import React,{useState as S} from 'react';
export function Pic({file,label}){const[bad,B]=S(false);React.useEffect(()=>B(false),[file]);return <div className="pic">{file&&!bad?<img src={file.startsWith('data:')?file:'/images/'+file} onError={()=>B(true)} alt={label}/>:<div>◇<small>{label}</small></div>}</div>}
export function Upload({onChange}){return <input type="file" accept="image/*" onChange={e=>{const f=e.target.files[0];if(!f)return;if(f.size>2000000)return alert('Choose an image under 2 MB');const r=new FileReader();r.onload=()=>onChange(r.result);r.readAsDataURL(f)}}/>}

