export type Lang = "en" | "zh"

export type WorkStatus = "BEFORE_WORK" | "AFTER_WORK" | "LUNCH_BREAK" | "WORKING"

const en = {
  headerSubtitle: "Real-time payroll",
  langToggle: "中文",

  salary: "Monthly salary",
  startTracking: "Start Tracking",
  setupHint: "Finish setup to start tracking",
  earnedToday: "Earned today",
  goal: "Goal",
  effectiveHoursToday: "Effective hours today",
  hourlyRate: "Hourly rate",
  thisMonthTotal: "This month",
  deskHoursThisMonth: "Desk hours this month",
  settings: "Settings",
  workingTag: "[Working]",
  offTag: "[Off duty]",

  workSettingsTitle: "Work settings",
  startTime: "Work start time",
  lunchStartTime: "Lunch start time",
  workHoursPerDay: "Work hours per day",
  lunchDuration: "Lunch duration (hours)",
  lunchIncluded: "Paid lunch (lunch is included in work hours)",
  workingDaysPerMonth: "Working days per month",
  currency: "Currency",
  effectivePerDay: "Effective per day: {value}h",
  totalPerMonth: "Total per month: {value}h",
  effectiveTotal: "Effective total: {value}h",
  resetAll: "Reset all data",

  footerThanks: "Thanks for using",
  footerNote: "Keep a healthy work rhythm",
}

const zh: typeof en = {
  headerSubtitle: "工资小票",
  langToggle: "EN",

  salary: "月薪",
  startTracking: "开始追踪",
  setupHint: "设置完成后开始使用",
  earnedToday: "今日已赚",
  goal: "目标",
  effectiveHoursToday: "今日有效工作时长",
  hourlyRate: "时薪",
  thisMonthTotal: "本月总计",
  deskHoursThisMonth: "本月坐班时长",
  settings: "设置",
  workingTag: "[工作中]",
  offTag: "[休息中]",

  workSettingsTitle: "工作设置",
  startTime: "每天开始时间",
  lunchStartTime: "午休开始时间",
  workHoursPerDay: "每天工作小时数",
  lunchDuration: "午休时长（小时）",
  lunchIncluded: "午休时也计薪（午休时间包含在工作时间内）",
  workingDaysPerMonth: "每月工作日数",
  currency: "货币",
  effectivePerDay: "每天有效工作: {value}h",
  totalPerMonth: "每月总工作: {value}h",
  effectiveTotal: "有效工作: {value}h",
  resetAll: "重置所有数据",

  footerThanks: "感谢使用",
  footerNote: "保持健康的工作节奏",
}

const UI_TEXT: Record<Lang, typeof en> = { en, zh }

const WORK_STATUS_MESSAGES: Record<Lang, Record<WorkStatus, string>> = {
  en: {
    BEFORE_WORK: "Work hasn't started yet. Don't stress about what hasn't happened.",
    AFTER_WORK: "You're off the clock! Good work today — go get some rest.",
    LUNCH_BREAK: "Lunch break — enjoy your meal!",
    WORKING:
      "Work takes up 5/7 of the year. If it's not making you happy, stop and do something that does.",
  },
  zh: {
    BEFORE_WORK: "还没到上班时间，不要焦虑还没发生的事哦～",
    AFTER_WORK: "下班时间到了！今天辛苦了，好好休息吧～",
    LUNCH_BREAK: "午休时间，好好享受午餐！",
    WORKING:
      "工作日几乎占据一年的5/7，不开心的话就先停下来，做让自己开心的事！",
  },
}

// 每日一句 - 基于日期生成固定的鼓励话语
const DAILY_QUOTES: Record<Lang, string[]> = {
  en: [
    "Take care of yourself today — rest matters even when work is busy.",
    "Every minute of effort adds up to a better tomorrow.",
    "Work exists to support life — don't forget to enjoy it.",
    "If you're tired, stop. Your health comes first.",
    "Slow is smooth, smooth is fast. Keep your own pace.",
    "Be kind to yourself today — you deserve gentleness.",
    "Work is only part of life. Remember to enjoy the rest of it.",
    "Resting when tired isn't laziness — it's wisdom.",
    "Your worth isn't only at work — it's in every moment of your life.",
    "Stay balanced: work matters, but your wellbeing matters more.",
    "Smile today — you're quietly getting better.",
    "Don't push yourself too hard; rest is how you go further.",
    "However busy it gets, save a little time for yourself.",
    "Your effort will be seen — but take care of yourself too.",
    "Keep a good mood today; it's the best state for work.",
    "Work is for a better life — don't get it backwards.",
    "When you're tired, stop and look out the window for a while.",
    "Health is your most important asset. Protect it.",
    "No job matters more than your happiness and health.",
    "Remember today: you're already doing well.",
    "Keep your rhythm — don't let work take over your life.",
    "A proper break isn't wasted time; it's how you move forward.",
    "Work matters, but how you feel matters more.",
    "Remember today that you deserve to be treated gently.",
    "Rest is the best investment you can make in yourself.",
    "Work supports life — don't let it become all of life.",
    "Stay balanced: both work and life deserve your attention.",
    "Remember today: you're doing great.",
    "A good rest helps you go further.",
    "As busy as it gets, take care of yourself.",
    "Keep a good mood today — it's the best state for work.",
  ],
  zh: [
    "今天也要好好照顾自己，工作再忙也要记得休息～",
    "每一分钟的努力都在为更好的未来积累，加油！",
    "工作是为了生活，不要忘记生活的美好～",
    "累了就停下来，你的健康比什么都重要！",
    "慢慢来，比较快。保持自己的节奏就好～",
    "今天也要记得对自己好一点，你值得被温柔对待～",
    "工作只是生活的一部分，别忘了享受生活～",
    "累了就休息，这不是偷懒，是智慧～",
    "你的价值不只在工作中，也在生活的每一个瞬间～",
    "保持平衡，工作重要，但你的身心健康更重要～",
    "今天也要记得微笑，因为你在努力变得更好～",
    "不要把自己逼得太紧，适当的休息是为了走得更远～",
    "工作再忙，也要记得给自己留点时间～",
    "你的努力会被看见，但也要记得照顾好自己～",
    "今天也要保持好心情，因为好心情是最好的工作状态～",
    "工作是为了更好的生活，不要本末倒置～",
    "累了就停下来，看看窗外的风景，放松一下～",
    "你的身心健康是最重要的财富，要好好保护～",
    "工作再重要，也比不上你的快乐和健康～",
    "今天也要记得，你已经做得很好了～",
    "保持节奏，不要被工作绑架了生活～",
    "适当的休息不是浪费时间，而是为了更好地前进～",
    "工作很重要，但你的感受更重要～",
    "今天也要记得，你值得被温柔对待～",
    "累了就休息，这是对自己最好的投资～",
    "工作是为了生活，不要让工作成为生活的全部～",
    "保持平衡，工作与生活都很重要～",
    "今天也要记得，你已经很棒了～",
    "适当的休息，是为了走得更远～",
    "工作再忙，也要记得照顾好自己～",
    "今天也要保持好心情，因为好心情是最好的工作状态～",
  ],
}

export { UI_TEXT, WORK_STATUS_MESSAGES, DAILY_QUOTES }
