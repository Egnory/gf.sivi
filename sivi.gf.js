// ==UserScript==
// @name         sivi.gf
// @version      1.0
// @author       sivi
// @match        https://gf2-bbs.exiliumgf.com/*
// @icon         https://gf2-cn.cdn.sunborngame.com/website/official/web_head.jpg
// @grant        none
// ==/UserScript==

const args = (method = 'GET', body = undefined) => ({
  ...(body && { body: JSON.stringify(body) }),
  headers: { Authorization: localStorage.getItem('key'), ...(body && { 'Content-Type': 'application/json' }) },
  method
})

const url = (api = '') => `https://gf2-bbs-api.exiliumgf.com/community/${api}`

const workflow = async () => {
  fetch(url('task/common_sign_in'), args('POST'))
  const topics = (await (await fetch(url('topic/list'), args())).json()).data.list.slice(0, 3)
  Promise.all(topics.flatMap(({ topic_id }) => [fetch(url(`topic/like/${topic_id}`), args()), fetch(url(`topic/${topic_id}`), args()), fetch(url(`topic/share/${topic_id}`), args())]))
  fetch(url('item/exchange_list'), args())
    .then(res => res.json())
    .then(({ data }) => Promise.all(data.list.flatMap(item => Array.from({ length: item.max_exchange_count - item.exchange_count }, () => fetch(url('item/exchange'), args('POST', { exchange_id: item.exchange_id }))))))
}

workflow()
