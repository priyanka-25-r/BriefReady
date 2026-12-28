import { review, valid } from '../model.js'
export default function handler(req,res){
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='POST') return res.status(405).end()
  if(Number(req.headers['content-length'])>40000)return res.status(413).end()
  if(!valid(req.body?.text))return res.status(400).json({error:'Enter 1 to 5,000 characters.'})
  return res.status(200).json(review(req.body.text))
}
