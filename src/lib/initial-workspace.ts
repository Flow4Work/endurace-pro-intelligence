import { cookies, headers } from 'next/headers';
import { cookieName } from './session';
import type { Actor } from './types';
import { getActor, getDefaultActor, getWorkspace, isLocalHost, isPublicDemo } from './store';

async function readInitialWorkspace(productResearchOnly: boolean) {
 const jar=await cookies();
 const actor=getActor(jar.get(cookieName)?.value);
 if(actor)return productResearchOnly?{initialResearchAccess:true,needsSession:false}:{initialWorkspace:getWorkspace(actor),needsSession:false};

 const host=(await headers()).get('host')||'';
 const loopback=/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.exec(host)?.[1]?.toLowerCase();
 const role=loopback&&isLocalHost(loopback)?'Owner':isPublicDemo()?'Viewer':null;
 /* Public portfolio: always render the first document for the read-only viewer, even before any API request has
    created the Viewer member (a fresh serverless instance has none). Only the role is read; no session, no write. */
 const PUBLIC_VIEWER:Actor={id:'public-viewer',name:'Portfolio viewer',role:'Viewer'};
 if(!role)return {initialError:'signInRequired'};
 if(productResearchOnly)return {initialResearchAccess:true,needsSession:true};
 const fallback=getDefaultActor(role)||(role==='Viewer'?PUBLIC_VIEWER:undefined);
 return fallback?{initialWorkspace:getWorkspace(fallback),needsSession:true}:undefined;
}

export async function loadInitialWorkspace(productResearchOnly=false) {
 try {return await readInitialWorkspace(productResearchOnly);}
 catch(error){console.error(error);return {initialError:'serverError'};}
}
