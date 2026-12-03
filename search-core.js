/* All listing surfaces use this convenience policy; it is not security. */
(function(root){
 const normalized=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s:_\-’'()]/g,'');
 const allowed=(d,level=0)=>Number.isInteger(d.spoiler_level)&&d.spoiler_level<=level;
 const visibleDocuments=(all,level=0)=>all.filter(d=>allowed(d,level)&&d.tier!==4);
 function rank(d,query){
  const q=normalized(query);if(!q)return 1;
  const groups=[[d.entity_names||[],1000],[[d.display_title,d.title,d.en],950],[[d.id,...(d.items||[]),...(d.mods||[])],900],[[...(d.aliases||[]),...(d.integration_aliases||[])],800],[d.keywords||[],700]];
  let best=0;
  for(const [values,weight] of groups)for(const v of values){const n=normalized(v);if(n===q)best=Math.max(best,weight);else if(n.includes(q))best=Math.max(best,weight-250)}
  if(normalized(d.body_text).includes(q))best=Math.max(best,150);
  const words=query.trim().split(/\s+/).map(normalized).filter(Boolean);
  const corpus=normalized([d.title,d.en,...(d.entity_names||[]),...(d.aliases||[]),...(d.mods||[]),...(d.items||[]),...(d.keywords||[]),d.body_text].join(' '));
  if(!best&&words.length>1&&words.every(w=>corpus.includes(w)))best=100;
  return best;
 }
 function searchDocs(all,query,level,filter={}){
  return visibleDocuments(all,level).filter(d=>Object.entries(filter).every(([k,v])=>!v||(Array.isArray(d[k])?d[k].includes(v):String(d[k])===v))).map(d=>({d,score:rank(d,query)+(rank(d,query)>0&&d.content_role==='PRACTICAL'?35:0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.d.title.localeCompare(b.d.title,'ko')).map(x=>x.d);
 }
 const api={normalized,allowed,visibleDocuments,rank,searchDocs};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AERO_SEARCH=api;
})(typeof window==='undefined'?{}:window);
