/**
 * 浙江农林大学校园求助资源
 * ------------------------------------------------------------
 * 全部条目来自学校官网（2025 年 6 月更新）与临安区政府公开信息，
 * 链接见 sources。热线一律同时给 number（展示）与 tel（可拨号，见 AGENTS.md §1.6）。
 * 信息会变：页面必须同时展示「以学校官网为准」与整理时间。
 */
export interface CampusAddress {
  place: string
  detail: string
}

export interface CampusPhone {
  label: string
  number: string
  tel: string
}

export const CAMPUS = {
  school: '浙江农林大学',
  centerName: '心理健康教育中心',
  centerOrg: '学生工作部（学生处）直属',
  centerIntro:
    '中心成立于 2000 年 9 月，2006 年被浙江省教育厅授予首批「高校心理健康教育示范单位」，先后与杭州市第七人民医院、临安区第五人民医院签订校医合作协议。现有专职教师 7 名（含 2 位注册心理师、1 位心理治疗师）、兼职咨询师 20 名。',
  motto: '生态育心，让每一位学子都拥有一片心灵绿洲',
  rooms:
    '个别咨询室、团体活动室、心理测评室、沙盘室、积极心理体验室、心理宣泄室、团体督导室',
  addresses: [
    { place: '东湖校区', detail: '心理健康教育中心 208、209 室（活动中心一带）' },
    { place: '衣锦校区', detail: '实验大楼 202 室' },
    { place: '行政办公室', detail: '校卫生所二楼 214（武肃街 666 号）' },
  ] satisfies CampusAddress[],
  phones: [
    { label: '中心综合（预约与咨询事务）', number: '0571-63741140', tel: '057163741140' },
    { label: '中心办公室（212 / 214）', number: '0571-63742101', tel: '057163742101' },
    { label: '中心办公室（214）', number: '0571-63742103', tel: '057163742103' },
  ] satisfies CampusPhone[],
  email: 'xlzx@zafu.edu.cn',
  wechat: '浙农林大心灵绿洲',
  booking: [
    { title: '下载「智慧浙农林」APP', detail: '用学号登录，这就是学校官方的预约入口。' },
    { title: '首页找到「心理咨询」', detail: '在服务/应用列表里搜索「心理咨询」也能进。' },
    { title: '按提示填写预约表', detail: '想谈的方向可以写得很笼统（比如「最近睡不好」），不需要先证明自己严重。' },
    { title: '提交后等通知', detail: '一般会由中心老师电话或 APP 消息确认时间；急事直接打 0571-63741140。' },
  ],
  medical: [
    {
      label: '校医院（东湖校区）',
      detail: '躯体不适、失眠开药前的初步评估、转诊建议（备用线 0571-63743505）',
      number: '0571-63740236',
      tel: '057163740236',
    },
    {
      label: '校医院（衣锦校区）',
      detail: '同上，衣锦校区就近就医',
      number: '0571-61062019',
      tel: '057161062019',
    },
    {
      label: '临安区第五人民医院（精神专科）',
      detail: '精神科门诊、心理测评、药物治疗；地址：临安区锦城街道横街村小山头 63 号',
      number: '0571-63926149',
      tel: '057163926149',
    },
    {
      label: '杭州市第七人民医院（心理专科）',
      detail: '浙江大学医学院附属精神卫生中心，杭州市心理危机干预中心所在地',
      number: '0571-85029595（24 小时心理援助热线）',
      tel: '057185029595',
    },
    {
      label: '后勤服务总热线',
      detail: '宿舍、餐饮、生活困难等实际问题的快速通道',
      number: '0571-63741234',
      tel: '057163741234',
    },
  ],
  sources: [
    { label: '中心简介（学校官网）', href: 'https://xlzx.zafu.edu.cn/info/1022/1083.htm' },
    { label: '咨询简介及预约方式', href: 'https://xlzx.zafu.edu.cn/xlfw1/zxjjjyyfs.htm' },
    { label: '联系我们（咨询地点）', href: 'https://xlzx.zafu.edu.cn/zxyl/lxwm.htm' },
    { label: '学工部工作人员联系方式', href: 'https://xgb.zafu.edu.cn/bmjs/gzry__.htm' },
    { label: '临安区第五人民医院', href: 'http://www.linan.gov.cn/art/2025/5/8/art_1229707888_59116886.html' },
    { label: '杭州市第七人民医院心理热线', href: 'https://www.hz7hospital.com/msociety/xlrx.html' },
  ],
  verifiedAt: '2025-06',
}

/** 校园四级求助顺序：从最轻到最重，任何一步都可以开始 */
export const CARE_PATH = [
  {
    step: 1,
    title: '先找一个能听你说话的人',
    who: '室友、朋友、班主任、辅导员',
    detail:
      '一句话就够：「我最近状态不太好，想跟你说说。」不想让熟人知道，也可以先打热线，匿名同样有效。',
  },
  {
    step: 2,
    title: '预约校心理健康教育中心',
    who: '中心专职咨询师（免费、保密）',
    detail:
      '在「智慧浙农林」APP 里预约，或直接到东湖校区 208/209、衣锦校区实验大楼 202。一般 6–8 次为一个疗程，不需要先「病得够重」才能去。',
  },
  {
    step: 3,
    title: '需要时去校医院或精神科',
    who: '校医院 → 临安区第五人民医院 / 杭州市第七人民医院',
    detail:
      '如果吃睡、注意力、上课状态受影响超过两周，或出现明显躯体症状，去精神科门诊做一次评估。用药与否只能由医生判断。',
  },
  {
    step: 4,
    title: '紧急情况直接走急诊',
    who: '120 / 110 + 身边真实的人',
    detail:
      '有明确的自伤冲动、已经采取行动、或身边有危险物品时，不要等预约：拨 120 或 110，并让一个真人陪着你。',
  },
]
