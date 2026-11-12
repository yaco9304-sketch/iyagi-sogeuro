const readingText = pages => pages.flat().map(b => b.kind === 'speech' ? `${b.speaker}: “${b.text}”` : b.text).join('\n\n');

export function turtleReadingEdition(previous) {
  const work = structuredClone(previous), [court, shore] = work.readings;
  work.version = 'turtle-perspective-v2';
  court.pages.push(structuredClone(shore.pages[0]));
  court.reading = readingText(court.pages);
  court.location += ' / 마지막 쪽: 원작의 뒤 사건, PDF 35–37쪽 요약·37–38쪽 현대어 옮김';
  court.context += ' 마지막 쪽에서는 원작의 뒤 사건으로 넘어가 육지에서 자라가 직접 한 말을 읽어요. 내 체험의 결과가 아니에요.';
  court.question = '육지에서 “나를 위해”라고 하는 자라의 말을 읽으니, 왕 앞에서 내가 한 말은 어떻게 들리나요?';
  court.comparePage = court.pages.length - 1;
  shore.pages = shore.pages.slice(1);
  shore.title = '토끼가 웃은 까닭';
  shore.context = '원작에서 육지에 닿은 자라가 남은 간이라도 가져다 달라고 매달린 뒤예요. 내 체험은 육지에 닿기 전에 멈췄어요.';
  shore.location = '『토생전』 PDF 38–39쪽 제작진 현대어 옮김 · 가운데 일부 생략';
  shore.reading = readingText(shore.pages);
  shore.question = '토끼가 웃는 모습을 자라는 어떻게 받아들이나요?';
  return work;
}

export function kingReadingEdition(previous, minister) {
  const work = structuredClone(previous), reading = work.readings[0];
  work.version = 'king-perspective-v2';
  const shore = minister.readings.find(r => r.id === 'role-minister-taunt');
  reading.pages.push(structuredClone(shore.pages[0]));
  reading.reading = readingText(reading.pages);
  reading.location += ' / 마지막 쪽: 『토생전』 PDF 38–39쪽 현대어 옮김 · 가운데 일부 생략';
  reading.context += ' 마지막 쪽은 내가 없던 육지에서 오간 말이에요. 내 체험의 결과로 이어진 말은 아니에요.';
  reading.help += ' 육지의 말을 용왕도 이때 알고 있었다고 생각하지 않도록, 인물이 있는 자리와 읽는 내가 보는 자리를 나누어 보세요.';
  return work;
}
