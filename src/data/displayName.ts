export function displayName(value: string | undefined): string {
  const name = value?.trim() ?? '';
  return name === '카카오 사용자' ? '' : name;
}

export function greetingForName(value: string | undefined): string {
  const name = displayName(value);
  return name ? `${name}님, 반가워요!` : '반가워요!';
}
