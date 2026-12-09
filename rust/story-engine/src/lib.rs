//! Replay the event history of the role-pair activity against its original manuscript.
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::BTreeMap;

type Fields = BTreeMap<String, Value>;

#[derive(Deserialize)]
pub struct Manuscript {
    start: String,
    nodes: BTreeMap<String, Node>,
    #[serde(default)]
    meters: Vec<Meter>,
}

#[derive(Deserialize)]
struct Node {
    actor: u8,
    #[serde(default)]
    paired: bool,
    choices: Vec<Choice>,
    #[serde(default)]
    private: bool,
    #[serde(default)]
    requires: Fields,
    partner: Option<Partner>,
}

#[derive(Deserialize)]
struct Meter {
    key: String,
    start: i64,
    min: i64,
    max: i64,
}

#[derive(Deserialize)]
struct Partner {
    fallback: String,
    after: BTreeMap<String, String>,
}

#[derive(Deserialize)]
struct Choice {
    id: String,
    actor: Option<u8>,
    #[serde(default, rename = "spokenSet")]
    spoken_set: Fields,
    next: String,
    #[serde(default)]
    when: Fields,
    #[serde(default)]
    set: Fields,
    #[serde(default)]
    public: bool,
}

#[derive(Deserialize)]
pub struct Action {
    actor: u8,
    speech: Option<String>,
    node: String,
    action: String,
}

struct Played<'a> {
    action: &'a Action,
    private: bool,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct State {
    pub node: String,
    facts: Fields,
    pub choices: Vec<String>,
    partner_choice: Option<String>,
}

fn matches(fact: Option<&Value>, condition: &Value) -> bool {
    let Some(bounds) = condition.as_object() else {
        return fact == Some(condition);
    };
    let Some(number) = fact.and_then(Value::as_f64) else {
        return false;
    };
    bounds
        .get("gte")
        .is_none_or(|v| v.as_f64().is_some_and(|lo| number >= lo))
        && bounds
            .get("lte")
            .is_none_or(|v| v.as_f64().is_some_and(|hi| number <= hi))
}

fn satisfies(facts: &Fields, conditions: &Fields) -> bool {
    conditions
        .iter()
        .all(|(key, condition)| matches(facts.get(key), condition))
}

impl Choice {
    fn available(&self, facts: &Fields) -> bool {
        satisfies(facts, &self.when)
    }

    fn apply(&self, facts: &mut Fields, meters: &[Meter], spoken: bool) -> Result<(), String> {
        let spoken_fields = self.spoken_set.iter().filter(|_| spoken);
        for (key, effect) in self.set.iter().chain(spoken_fields) {
            let next = if effect.is_object() {
                let delta = effect
                    .get("add")
                    .and_then(Value::as_i64)
                    .ok_or_else(|| format!("invalid increment for {key}"))?;
                let old = match facts.get(key) {
                    None | Some(Value::Null) => 0,
                    Some(value) => value
                        .as_i64()
                        .ok_or_else(|| format!("invalid meter {key}"))?,
                };
                Value::from(
                    old.checked_add(delta)
                        .ok_or_else(|| format!("meter overflow: {key}"))?,
                )
            } else {
                effect.clone()
            };
            let value = if let Some(meter) = meters.iter().find(|meter| &meter.key == key) {
                let number = next
                    .as_i64()
                    .ok_or_else(|| format!("invalid meter {key}"))?;
                Value::from(number.clamp(meter.min, meter.max))
            } else {
                next
            };
            facts.insert(key.clone(), value);
        }
        Ok(())
    }
}

impl Manuscript {
    pub fn replay(&self, edition: &str, actions: &[Action]) -> Result<State, String> {
        let responses = match edition {
            "ensemble-v1" | "ensemble-v2" | "ensemble-v3" => false,
            "ensemble-v4" | "ensemble-v5" | "ensemble-v6" | "ensemble-v7" | "ensemble-v8"
            | "ensemble-v9" | "ensemble-v10" | "ensemble-v11" | "ensemble-v12" | "ensemble-v13"
            | "ensemble-v14" | "ensemble-v15" | "ensemble-v16" => true,
            _ => return Err(format!("unknown edition: {edition}")),
        };
        let mut facts = Fields::from([
            ("liverClaim".to_string(), Value::Bool(false)),
            ("returnAsked".to_string(), Value::Bool(false)),
        ]);
        for meter in &self.meters {
            facts.insert(meter.key.clone(), Value::from(meter.start));
        }
        let mut node = self.start.as_str();
        let mut history = Vec::with_capacity(actions.len());
        for (index, action) in actions.iter().enumerate() {
            let turn = self
                .nodes
                .get(node)
                .ok_or_else(|| format!("no turn at action {index}"))?;
            if action.node != node
                || action.actor > 1
                || (!turn.paired && action.actor != turn.actor)
                || !satisfies(&facts, &turn.requires)
            {
                return Err(format!("unexpected turn at action {index}"));
            }
            let choice = turn
                .choices
                .iter()
                .find(|c| {
                    c.id == action.action
                        && (!turn.paired || c.actor == Some(action.actor))
                        && c.available(&facts)
                })
                .ok_or_else(|| format!("unavailable action at {index}"))?;
            choice.apply(
                &mut facts,
                &self.meters,
                action
                    .speech
                    .as_deref()
                    .is_some_and(|text| !text.trim().is_empty()),
            )?;
            history.push(Played {
                action,
                private: turn.private && !choice.public,
            });
            node = &choice.next;
        }
        let mut choices = Vec::new();
        let mut partner_choice = None;
        if node != "end" {
            let turn = self
                .nodes
                .get(node)
                .ok_or_else(|| format!("unknown node: {node}"))?;
            if !satisfies(&facts, &turn.requires) {
                return Err(format!("unmet conditions for {node}"));
            }
            choices = turn
                .choices
                .iter()
                .filter(|c| (!turn.paired || c.actor == Some(turn.actor)) && c.available(&facts))
                .map(|c| c.id.clone())
                .collect();
            if !choices.is_empty() {
                let remembered = if matches!(edition, "ensemble-v15" | "ensemble-v16")
                    && node == "next-explain"
                {
                    let yesterday = actions
                        .iter()
                        .find(|e| e.node == "today")
                        .map(|e| e.action.as_str());
                    let question = actions
                        .last()
                        .filter(|e| e.node == "tomorrow")
                        .map(|e| e.action.as_str());
                    match (yesterday, question) {
                        (Some("fire"), Some("ask-tell")) => Some("neighbors"),
                        (Some("wait"), Some("ask-tell" | "ask-invite")) => Some("limit"),
                        _ => None,
                    }
                } else {
                    None
                };
                partner_choice =
                    if let Some(reply) = remembered.filter(|r| choices.iter().any(|c| c == r)) {
                        Some(reply.to_string())
                    } else if responses {
                        let rule = turn.partner.as_ref().ok_or("missing partner rule")?;
                        let reply = history
                            .iter()
                            .rev()
                            .filter(|e| !e.private || e.action.actor == turn.actor)
                            .filter_map(|e| {
                                rule.after
                                    .get(&format!("{}/{}", e.action.node, e.action.action))
                            })
                            .find(|reply| choices.contains(reply))
                            .or_else(|| choices.contains(&rule.fallback).then_some(&rule.fallback))
                            .ok_or("no available partner response")?;
                        Some(reply.clone())
                    } else {
                        choices.first().cloned()
                    };
            }
        }
        Ok(State {
            node: node.to_string(),
            facts,
            choices,
            partner_choice,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    #[test]
    fn both_range_bounds_are_inclusive() {
        let range = json!({"gte": 1, "lte": 3});
        for n in 0..=4 {
            assert_eq!(matches(Some(&json!(n)), &range), (1..=3).contains(&n));
        }
        assert!(!matches(None, &range));
        assert!(!matches(Some(&json!("2")), &range));
    }

    #[test]
    fn partner_cannot_answer_a_private_observation() {
        let mut manuscript: Manuscript = serde_json::from_value(json!({
            "start": "look",
            "nodes": {
                "look": {"actor": 1, "private": true, "choices": [
                    {"id": "observe", "next": "reply"}
                ]},
                "reply": {"actor": 0, "choices": [
                    {"id":"describe","next":"end"}, {"id":"ask","next":"end"}
                ], "partner":{"after":{"look/observe":"describe"},"fallback":"ask"}}
            }
        }))
        .unwrap();
        let actions = [Action {
            actor: 1,
            speech: None,
            node: "look".into(),
            action: "observe".into(),
        }];
        assert_eq!(
            manuscript
                .replay("ensemble-v5", &actions)
                .unwrap()
                .partner_choice
                .as_deref(),
            Some("ask")
        );
        manuscript.nodes.get_mut("look").unwrap().choices[0].public = true;
        assert_eq!(
            manuscript
                .replay("ensemble-v5", &actions)
                .unwrap()
                .partner_choice
                .as_deref(),
            Some("describe")
        );
        assert!(manuscript.replay("unpublished", &actions).is_err());
    }

    #[test]
    fn replay_rejects_another_seat_wrong_scene_or_unavailable_choice() {
        let manuscript: Manuscript = serde_json::from_value(json!({
            "start":"request",
            "nodes":{"request":{"actor":0,"choices":[
                {"id":"give","next":"end","when":{"hasRuby":true}},
                {"id":"stay","next":"end"}
            ]}}
        }))
        .unwrap();
        for (actor, node, action) in [
            (1, "request", "stay"),
            (0, "later", "stay"),
            (0, "request", "give"),
        ] {
            assert!(manuscript
                .replay(
                    "ensemble-v1",
                    &[Action {
                        actor,
                        speech: None,
                        node: node.into(),
                        action: action.into()
                    }]
                )
                .is_err());
        }
    }
}
