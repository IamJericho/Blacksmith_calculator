(()=>{
 const A=window.BAuth,get=id=>document.getElementById(id),status=get('loginStatus');let mode='password',busy=false;
 function setMode(value){mode=value;const recovery=value==='recovery',password=value!=='key';get('passwordFields').hidden=!password;get('keyFields').hidden=value!=='key';get('recoveryFields').hidden=!recovery;get('recoveryCode').required=get('recoveryConfirm').required=recovery;get('username').required=get('password').required=password;get('password').minLength=recovery?12:0;get('password').autocomplete=recovery?'new-password':'current-password';document.querySelector('label[for="password"]').textContent=recovery?'New password':'Password';get('accessKey').required=value==='key';for(const id of ['password','key','recovery'])get(id+'Tab').setAttribute('aria-pressed',String(value===id));}

 function destination(account){if(account.needsSetup||account.mustChangePassword)return new URL('profile.html',location.href).href;const wanted=new URL(location.href).searchParams.get('next')||'index.html',target=new URL(wanted,location.href);return target.origin===location.origin&&['index.html','profile.html','activity.html'].includes(target.pathname.split('/').pop())?target.href:new URL('index.html',location.href).href;}
 get('passwordTab').onclick=()=>setMode('password');get('keyTab').onclick=()=>setMode('key');get('recoveryTab').onclick=()=>setMode('recovery');setMode('password');
 get('loginForm').onsubmit=async e=>{e.preventDefault();if(mode==='recovery'&&get('password').value!==get('recoveryConfirm').value){status.textContent='Passwords do not match. Re-enter the confirmation password.';window.blacksmithFieldError?.('recoveryConfirm','Enter the same password in both password fields.');get('recoveryConfirm').focus();return;}if(busy)return;busy=true;get('signIn').disabled=true;status.textContent='Signing in…';try{const payload={mode,remember:get('remember').checked,...(mode==='key'?{key:get('accessKey').value.trim()}:{username:get('username').value.trim(),password:get('password').value,...(mode==='recovery'?{code:get('recoveryCode').value.trim()}:{})})};const result=await A.request('/auth/login','POST',payload);A.store(result,payload.remember);location.replace(destination(result.account));}catch(e){status.textContent=e.message;}finally{get('password').value='';get('accessKey').value='';get('recoveryCode').value='';get('recoveryConfirm').value='';busy=false;get('signIn').disabled=false;}};
 const retry=get('retrySignIn');
 async function resumeSignIn(){
   if(busy||!A.state)return;
   busy=true;
   retry.hidden=false;
   retry.disabled=get('signIn').disabled=true;
   status.textContent='Checking saved sign-in…';
   const token=A.state.token;
   try{
     const data=await A.request('/auth/me');
     if(A.state?.token!==token)return;
     A.account(data.account);
     location.replace(destination(data.account));
   }catch(error){
     if(A.state?.token!==token)return;
     if(error.loginRequired||error.status===401){
       A.clear();
       status.textContent=error.message;
     }else{
       status.textContent='Could not check your saved sign-in. Try again when you have a connection.';
     }
   }finally{
     busy=false;
     retry.hidden=!A.state;
     retry.disabled=get('signIn').disabled=false;
   }
 }
 retry.onclick=resumeSignIn;
 window.addEventListener('online',resumeSignIn);
 const notice=A.native.get(sessionStorage,'blacksmith-login-notice');
 if(notice){
   A.native.remove(sessionStorage,'blacksmith-login-notice');
   retry.hidden=!A.state;
   status.textContent=A.state?'Could not check your saved sign-in. Try again when you have a connection.':notice;
 }else if(A.state){
   resumeSignIn();
 }
})();
