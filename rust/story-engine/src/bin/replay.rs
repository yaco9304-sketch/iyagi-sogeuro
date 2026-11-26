use iyagi_story_engine::{Action, Manuscript};
use serde::Deserialize;
use std::io;

#[derive(Deserialize)]
struct Request {
    edition: String,
    manuscript: Manuscript,
    histories: Vec<Vec<Action>>,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let request: Request = serde_json::from_reader(io::stdin().lock())?;
    let states = request
        .histories
        .iter()
        .map(|actions| request.manuscript.replay(&request.edition, actions))
        .collect::<Result<Vec<_>, _>>()?;
    serde_json::to_writer(io::stdout().lock(), &states)?;
    Ok(())
}
