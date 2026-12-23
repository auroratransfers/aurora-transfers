// The private token stays in the fragment until a human confirms the selected response.
const [answer,token] = location.hash.slice(1).split("=");
const language = new URLSearchParams(location.search).get("lang");
const confirmButton=document.querySelector("#confirm");
const result=document.querySelector("#result");
fetch("/track/protection.json").then(res=>res.json()).then(copy=>{
  const lang=Object.hasOwn(copy,language)?language:"en";
  const t=copy[lang];
  document.documentElement.lang=lang;
  document.querySelector("#review").hidden=false;
  if(!token||!["yes","disputed","outside"].includes(answer)) {
    result.textContent=t.invalid;
    return;
  }
  document.querySelector("#answer").textContent=t[answer];
  result.textContent=t.privacy;
  confirmButton.hidden=false;
  confirmButton.textContent=t.submit;
  confirmButton.onclick=async()=>{
    confirmButton.disabled=true;
    try {
      const response=await fetch("/api/v1/tracking",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({action:"review_closure",token,answer})});
      if(!response.ok && ![404,409].includes(response.status)) throw Error();
      result.textContent=response.ok?t.thanks:t.invalid;
      confirmButton.hidden=true;
      history.replaceState(null,"",location.pathname+location.search);
    } catch {
      result.textContent=t.retry;
      confirmButton.disabled=false;
    }
  };
}).catch(()=>{document.querySelector("#review").hidden=false;result.textContent="Please reload / Ponovno učitajte / Neu laden / Actualiser";});
