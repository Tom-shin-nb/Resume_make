export function getFormattingRules(maxLength?: number) {
  const rules = [
    "존댓말(합니다체)로 작성한다.",
    "한 문단은 2~3문장으로 구성한다.",
    "소제목을 활용하여 가독성을 높인다.",
  ];

  if (maxLength) {
    rules.push(`전체 글자수는 공백 포함 ${maxLength}자 이내로 작성한다.`);
  }

  return rules.join("\n");
}
