const monitoring = {days:30,actor:"",pages:[],request:0};
const sendAdmin = data=>api("/api/admin-data",{method:"POST",body:JSON.stringify(data)});
const monitorErrors = error=>notify(error.message,true);

function statsRow(item) {
  const rate=item.contacted?100*item.after_contact/item.contacted:null;
  const cells=[
    ["Viewed rides",item.viewed],["Detail opens",item.views],["Phone reveals",item.phones],
    ["Email reveals",item.emails],["Call clicks",item.calls],["WhatsApp",item.whatsapp],
    ["Email clicks",item.writes],["Messages",item.messages],["Confirmed",item.accepted],
    ["Rejected",item.rejected],["Cancelled",item.cancelled],
    ["After contact",item.after_contact+" / "+item.contacted],
    ["Cancel rate",rate==null?"-":rate.toFixed(1)+"%"]
  ];
  return `<article class="audit-row"><button class="text-button" data-actor="${esc(item.email)}"
    aria-pressed="${monitoring.actor===item.email}">${esc(item.email)}</button>
    <dl>${cells.map(([label,count])=>`<div class="${label==="Cancel rate" && rate>=30 && item.contacted>=5?"risk-rate":""}"><dt>${label}</dt><dd>${count}</dd></div>`).join("")}</dl></article>`;
}

function auditItem(item,alert=false) {
  const meta=item.metadata;
  const description=[meta.channel,meta.answer,meta.reason,meta.price!=null?meta.price+" "+meta.currency:null,
    meta.contactBy && "Contact: "+meta.contactBy,meta.priceBy && "Price: "+meta.priceBy,
    meta.time && "GPS: "+dateTime(meta.time),meta.alert && "#"+meta.alert].filter(Boolean).join(" · ");
  return `<article class="audit-item">
    <div><button class="text-button" data-ride-id="${esc(item.ride_id)}">${esc(item.reference)}</button>
    <small>${dateTime(item.occurred_at)} · ${esc(item.actor_id||meta.actor||"Passenger")}</small></div>
    <div><strong>${alert?"Review #"+esc(item.id):esc((item.event_type+" "+(item.to_status||"")).replaceAll("_"," "))}</strong>
    <p>${esc(description)}</p></div>
    ${alert?`<form data-review="${esc(item.id)}"><input required maxlength="500" aria-label="Review note" placeholder="Review note"><button class="secondary-button">Mark reviewed</button></form>`:""}
  </article>`;
}

async function loadMonitoring() {
  const {days,actor,pages}=monitoring;
  const request=++monitoring.request;
  const query=new URLSearchParams({resource:"monitoring",days,actor,before:pages.at(-1)||""});
  const data=await api("/api/admin-data?"+query);
  if(request!==monitoring.request) return;
  $("#auditStats").innerHTML=data.stats.map(statsRow).join("");
  $("#auditAlerts").innerHTML=data.alerts.map(row=>auditItem(row,true)).join("")||'<p class="empty">No alerts awaiting review.</p>';
  $("#auditLog").innerHTML=data.activity.map(row=>auditItem(row)).join("")||'<p class="empty">No activity in this period.</p>';
  $("#auditWho").textContent=actor||"All accounts";
  $("#auditReset").hidden=!actor;
  $("#auditPrev").disabled=!pages.length;
  $("#auditNext").disabled=!data.more;
  $("#auditNext").onclick=()=>{pages.push(data.activity.at(-1).id);loadMonitoring().catch(monitorErrors);};
  bindRideClicks($("#monitoringView"));
  $$("[data-review]").forEach(form=>form.onsubmit=async event=>{
    event.preventDefault();
    const button=$("button",form);
    button.disabled=true;
    try {
      await sendAdmin({action:"review_alert",alert:form.dataset.review,note:$("input",form).value});
      await loadMonitoring();
    } catch(error){button.disabled=false;monitorErrors(error);}
  });
}
$("#auditPrev").onclick=()=>{monitoring.pages.pop();loadMonitoring().catch(monitorErrors);};
$("#monitoringView").addEventListener("click",event=>{
  const button=event.target.closest("[data-actor],[data-days]");
  if(!button) return;
  if(button.dataset.days){
    monitoring.days=Number(button.dataset.days);
    $$("[data-days]").forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
  }else monitoring.actor=button.dataset.actor;
  monitoring.pages=[];
  loadMonitoring().catch(monitorErrors);
});

function showThread(target,messages) {
  const html=messages.map(m=>`<p><strong>${m.actor_type==="admin"?"Aurora":"Passenger"}</strong>
      <small>${dateTime(m.occurred_at)}</small><br>${esc(m.text)}</p>`).join("");
  if(target.dataset.size===undefined || Number(target.dataset.size)<messages.length){
    target.innerHTML=html;
    target.dataset.size=messages.length;
    target.scrollTop=target.scrollHeight;
  }
}

let chatRefresh;
function bindContacts(id,data) {
  const thread=$("#rideMessages");
  const error=$("#contactError");
  const buttons=$$("[data-contact]");
  buttons.forEach(button=>{
    button.hidden=!data.canContact;
    button.onclick=async()=>{
      const channel=button.dataset.contact;
      error.textContent="";
      button.disabled=true;
      try {
        const {value}=await sendAdmin({action:"contact",rideId:id,channel});
        if(!button.isConnected) return;
        if(channel==="phone"||channel==="email"){
          $("#masked-"+channel).textContent=value;
          button.hidden=true;
        } else if(channel==="write"){
          location.href="mailto:"+encodeURIComponent(value).replace("%40","@")+"?subject="+encodeURIComponent("Aurora "+data.ride.reference);
        } else {
          const number=value.replace(/[^0-9]/g,"");
          if(!number) throw Error("Invalid phone");
          if(channel==="call") location.href="tel:"+(value.trim().startsWith("+")?"+":"")+number;
          else location.href="https://wa.me/"+number;
        }
      }catch(e){error.textContent=e.message;}
      finally{button.disabled=false;}
    };
  });
  showThread(thread,data.messages||[]);
  clearInterval(chatRefresh);
  const form=$("#rideChat");
  form.hidden=["cancelled","rejected","completed","no_show"].includes(data.ride.status);
  if(form.hidden) return;
  chatRefresh=setInterval(async()=>{
    if(document.hidden || !thread.isConnected) return;
    try{
      const result=await api("/api/admin-data?resource=messages&id="+encodeURIComponent(id));
      showThread(thread,result.messages);
    }catch(e){error.textContent=e.message;}
  },12000);
  form.onsubmit=async event=>{
    event.preventDefault();
    const input=$("textarea",form),button=$("button",form);
    button.disabled=true;
    error.textContent="";
    try{
      const response=await sendAdmin({action:"chat",rideId:id,message:input.value});
      showThread(thread,response.messages);
      input.value="";
    }catch(e){error.textContent=e.message;}
    finally{button.disabled=false;}
  };
}
$("#rideDialog").addEventListener("close",()=>{
  clearInterval(chatRefresh);
  $("#rideDetail").replaceChildren();
});
