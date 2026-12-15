import {useEffect,useState,type ReactNode} from 'react';
import {api} from './services/api';
import {ConfigContext} from './config';
import type {Config} from './types';
export function ConfigProvider({children}:{children:ReactNode}){const [config,setConfig]=useState<Config|null>(null),[error,setError]=useState(false),[attempt,setAttempt]=useState(0);useEffect(()=>{let mounted=true;api.get<Config>('/config').then(value=>{if(mounted)setConfig(value)}).catch(()=>{if(mounted)setError(true)});return()=>{mounted=false}},[attempt]);if(error&&!config)return <div className="error-banner">Could not load configuration. <button onClick={()=>{setError(false);setAttempt(x=>x+1)}}>Retry</button></div>;if(!config)return <div className="loading">Loading configuration…</div>;return <ConfigContext.Provider value={config}>{children}</ConfigContext.Provider>}
