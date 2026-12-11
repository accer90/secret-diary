export const MOODS = [
  {
    id: 'happy',
    label: 'Happy',
    bg: '#FFF3F6',
    border: '#F4B8C8',
    text: '#9B4B6B',
    dot: '#E88AA7',
  },
  {
    id: 'loved',
    label: 'Loved',
    bg: '#FCE4EC',
    border: '#ECA3BA',
    text: '#A53D65',
    dot: '#D9799A',
  },
  {
    id: 'sad',
    label: 'Sad',
    bg: '#F7F3F6',
    border: '#D9CBD3',
    text: '#6E5B65',
    dot: '#96838D',
  },
  {
    id: 'excited',
    label: 'Excited',
    bg: '#FFF6EF',
    border: '#F3C7AE',
    text: '#9C5C3E',
    dot: '#E09772',
  },
  {
    id: 'peaceful',
    label: 'Peaceful',
    bg: '#F4F8F6',
    border: '#C8DDD3',
    text: '#4D6E60',
    dot: '#84B09D',
  },
  {
    id: 'angry',
    label: 'Angry',
    bg: '#FDF1F2',
    border: '#E9AEB6',
    text: '#9B424E',
    dot: '#D16A78',
  },
  {
    id: 'grateful',
    label: 'Grateful',
    bg: '#FFF5F8',
    border: '#F1C1D0',
    text: '#8F4D67',
    dot: '#D48AA5',
  },
  {
    id: 'missing-someone',
    label: 'Missing Someone',
    bg: '#F9F3FA',
    border: '#DFC7E4',
    text: '#74537B',
    dot: '#AC83B5',
  },
];

export function getMoodById(moodId) {
  return MOODS.find((m) => m.id === moodId) || MOODS[4];
}

export const AVATAR_STYLES = [
  { id: 'rose', label: 'Rose Petal', bg: '#FCE4EC', ring: '#F4B8C8', text: '#A53D65' },
  { id: 'blush', label: 'Soft Blush', bg: '#FFF1F5', ring: '#F4B8C8', text: '#8C4D65' },
  { id: 'ivory', label: 'Warm Ivory', bg: '#FDF8F4', ring: '#E9D3C5', text: '#6D544A' },
  { id: 'mauve', label: 'Dusty Mauve', bg: '#F7EFF5', ring: '#D9BED2', text: '#6C4C66' },
  { id: 'sage', label: 'Garden Sage', bg: '#F2F7F4', ring: '#C4DBD0', text: '#4B6B5C' },
];

export function getAvatarStyle(avatarId) {
  return AVATAR_STYLES.find((a) => a.id === avatarId) || AVATAR_STYLES[0];
}
