export interface Hotline {
  region: string
  name: string
  number: string
  note?: string
  tel?: string
}

export const HOTLINES: Hotline[] = [
  { region: '全国', name: '全国心理援助热线（24 小时）', number: '12356', tel: '12356' },
  { region: '全国', name: '希望 24 热线（24 小时）', number: '400-161-9995', tel: '4001619995' },
  {
    region: '浙江 · 杭州',
    name: '杭州市心理援助热线（24 小时，市七医院）',
    number: '0571-85029595',
    tel: '057185029595',
    note: '谐音「救我救我」，学生最常用',
  },
  {
    region: '北京',
    name: '北京心理危机研究与干预中心',
    number: '010-82951332',
    tel: '01082951332',
  },
  { region: '上海', name: '上海市心理援助热线', number: '021-12320-5', tel: '021123205' },
  { region: '广东', name: '广东省心理援助热线', number: '020-12320-5', tel: '020123205' },
  { region: '武汉', name: '教育部华中师范大学心理援助热线', number: '027-59427263', tel: '02759427263' },
  { region: '台湾', name: '安心专线', number: '1925', tel: '1925' },
  { region: '香港', name: '撒玛利亚防止自杀会', number: '2382 0000', tel: '23820000' },
  { region: '海外 · 美国', name: '988 Suicide & Crisis Lifeline', number: '988', tel: '988' },
  { region: '海外 · 英国', name: 'Samaritans', number: '116 123', tel: '116123' },
]

export const EMERGENCY_NOTE =
  '如果你已经采取行动、身边有危险物品，或出现胸痛、意识模糊等身体危险，请立刻拨打 110 / 120，或让身边的人陪你去最近的急诊。'
