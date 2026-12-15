import { detectEmotion } from './safety'
import { GENERIC_SOURCE, matchTopic } from '@/data/topics'
import type { EmotionKey } from './types'

const REFLECT: Record<EmotionKey, string> = {
  焦虑: '那种「怎么努力都追不上」的紧绷感，会让人连休息都觉得内疚。',
  低落: '情绪掉下去的时候，连起床、回消息这些小事都要额外用力，这不是懒。',
  愤怒: '被这样对待，生气是很自然的反应，你的界限被踩到了。',
  孤独: '一个人扛着的时候，最难的是没有人知道你在扛。',
  疲惫: '你不是不够坚强，是消耗得太久，身体先替你喊停了。',
  迷茫: '看不清方向的时候，人很容易怀疑是不是自己有问题，其实只是还缺几个能试的小台阶。',
  委屈: '明明不是你的错，却要你先消化情绪，这种憋着的滋味很难受。',
  平静: '你说得挺平静的，但能把这件事讲出来，说明它在你心里并不轻。',
  愉悦: '这份开心值得被认真接住，不是随口一句「还好啦」就能带过的。',
}

const CLOSERS: Record<EmotionKey, string[]> = {
  焦虑: ['如果今晚只能做一件让明天轻松一点的事，你会选哪件？', '你现在最担心的是「做不完」，还是「做不好」？'],
  低落: ['今天有没有一件最小的事，是你还能做到的？', '这份低落大概是从什么时候开始的？'],
  愤怒: ['你最希望对方当时说的一句话是什么？', '如果现在可以对他讲一句真话，你会讲哪句？'],
  孤独: ['最近一次觉得「有人懂我」是什么时候？', '这周有没有一个人，是你愿意主动发条消息的？'],
  疲惫: ['你上一次睡到自然醒是什么时候？', '最近是什么在持续消耗你？'],
  迷茫: ['这学期你最想验证的一个小假设是什么？', '如果不用考虑别人的期待，你会想试试什么？'],
  委屈: ['你希望被谁看见这件事？', '如果现在有人站在你这边，你最想让他做什么？'],
  平静: ['这件事在你心里占了多少分量？', '你希望我陪你先聊哪一部分？'],
  愉悦: ['这份开心想跟谁分享？', '是什么让这件事对你这么重要？'],
}

/**
 * 本地演示引擎：零密钥、零网络也能体验完整交互。
 * 结构复刻原项目演示模式（reflection + 具体建议 + 开放式提问），内容重新撰写。
 */
export function demoReply(
  text: string,
  presetEmotion?: EmotionKey,
): { content: string; emotion: EmotionKey; source: string } {
  const emotion = presetEmotion ?? detectEmotion(text).key
  const { entry } = matchTopic(text)
  const reflect = REFLECT[emotion]
  const closers = CLOSERS[emotion]
  const closer = closers[Math.floor(Math.random() * closers.length)]

  if (!entry) {
    return {
      emotion,
      source: GENERIC_SOURCE,
      content: [
        '我在听。' + reflect,
        '',
        '可以多告诉我一点吗——发生了什么，你最先感觉到不舒服的是哪一部分？',
        '',
        '（当前是本地演示模式：在「模型设置」里填入任意 OpenAI 兼容的密钥，就能变成真实的流式对话。）',
      ].join('\n'),
    }
  }

  const body = entry.demo.replace('{reflect}', reflect)
  // 语料本身通常已以开放问题收尾；再追加一句会变成「连问两个问题」，读起来像审讯
  const alreadyAsks = /[？?]\s*$/.test(body.trim())
  return {
    emotion,
    source: entry.name,
    content: [body, alreadyAsks ? '' : '\n' + closer, '', '（本地演示模式 · 内容来自内置主题语料，未调用模型）']
      .filter((s, i) => !(i === 1 && s === ''))
      .join('\n'),
  }
}
