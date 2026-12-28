import wink from 'wink-nlp'
import english from 'wink-eng-lite-web-model'
import { analyze } from './engine.js'
let nlp
export function review(text) {
  try {
    nlp ||= wink(english)
    const entities = nlp.readDoc(text).entities().out(nlp.its.detail)
      .filter(x=>['DATE','DURATION','MONEY','TIME','PERCENT'].includes(x.type) && text.includes(x.value))
      .map(({type,value})=>({type,value}))
    return {...analyze(text, entities), entities, mode:'wink'}
  } catch {
    return {...analyze(text), entities:[], mode:'rules'}
  }
}
export const valid = text => typeof text === 'string' && text.length<=5000 && /[\p{L}\p{N}]/u.test(text)
