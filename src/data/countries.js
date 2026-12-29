export const countries = [
  {
    code: 'UA',
    serverName: 'Ukraine',
    name: 'Україна',
    cities: 'Київ · Львів · Одеса',
    photo: null,
  },
  {
    code: 'IT',
    serverName: 'Italy',
    name: 'Італія',
    cities: 'Рим · Венеція · Флоренція',
    photo: '/images/home/italy.jpg',
  },
  {
    code: 'FR',
    serverName: 'France',
    name: 'Франція',
    cities: 'Париж · Ніцца · Ліон',
    photo: '/images/home/france.jpg',
  },
  {
    code: 'PT',
    serverName: 'Portugal',
    name: 'Португалія',
    cities: 'Лісабон · Порту',
    photo: '/images/home/portugal.jpg',
  },
];

export function getCountryName(serverName) {
  const found = countries.find((item) => item.serverName === serverName);
  return found ? found.name : serverName;
}