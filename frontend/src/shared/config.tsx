import {createContext,useContext} from 'react';
import type {Config} from './types';
export const ConfigContext=createContext<Config|null>(null);
export function useConfig(){const value=useContext(ConfigContext);if(!value)throw new Error('Configuration is unavailable.');return value;}
