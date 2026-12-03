// ==UserScript==
// @name         sivi.gf
// @version      1.2.1
// @author       sivi
// @match        https://gf2-bbs.exiliumgf.com/
// @icon         https://gf2-cn.cdn.sunborngame.com/website/official/web_head.jpg
// @updateURL    https://raw.githubusercontent.com/Egnory/gf.sivi/refs/heads/main/sivi.gf.js
// @downloadURL  https://raw.githubusercontent.com/Egnory/gf.sivi/refs/heads/main/sivi.gf.js
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==

// 社区每日
document.addEventListener('DOMContentLoaded', async () => {
  const url = (api = '') => `https://gf2-bbs-api.exiliumgf.com/community/${api}`
  const args = (method = 'GET', body = undefined) => ({
    ...(body && { body: JSON.stringify(body) }),
    headers: { Authorization: localStorage.getItem('key'), ...(body && { 'Content-Type': 'application/json' }) },
    method
  })

  fetch(url('task/common_sign_in'), args('POST'))
  const topics = (await (await fetch(url('topic/list'), args())).json()).data.list.slice(0, 3)
  Promise.all(topics.flatMap(({ topic_id }) => [fetch(url(`topic/like/${topic_id}`), args()), fetch(url(`topic/${topic_id}`), args()), fetch(url(`topic/share/${topic_id}`), args())]))
  fetch(url('item/exchange_list'), args())
    .then(res => res.json())
    .then(({ data }) => Promise.all(data.list.flatMap(item => Array.from({ length: item.max_exchange_count - item.exchange_count }, () => fetch(url('item/exchange'), args('POST', { exchange_id: item.exchange_id }))))))
})

// 屏蔽AI
const xhr = unsafeWindow.XMLHttpRequest.prototype
const open = xhr.open
const send = xhr.send
const text = Object.getOwnPropertyDescriptor(xhr, 'responseText').get
const res = Object.getOwnPropertyDescriptor(xhr, 'response').get

const blacklist = ['']

const filter = data => {
  data.data.list = data.data.list.filter(item => item.has_ai === 0 && !blacklist.includes(item.user_nick_name))
  return data
}

xhr.open = function (method, url, ...args) {
  this._url = url
  return open.call(this, method, url, ...args)
}

xhr.send = function (...args) {
  if (!this._url.startsWith('https://gf2-bbs-api.exiliumgf.com/community/topic/')) return send.apply(this, args)
  Object.defineProperties(this, {
    responseText: { get: () => JSON.stringify(filter(JSON.parse(text.call(this)))) },
    response: { get: () => filter(res.call(this)) }
  })
  return send.apply(this, args)
}
