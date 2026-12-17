window.Lab = window.Lab || {};
Lab.init = function() {
  let mode="autoencoder", dataset="all", encoderType="tanh", selected=0, busy=false, arbitrary=null, horizontal=false;
  // Display options: they change what is drawn, never the calculations.
  Lab.display={decoderWeights:false,biasInDiagram:true,biasAsW0:false};
  const models={};
  const modelKey=()=>`${dataset}:${encoderType}:${mode}`;
  const resetModel=()=>{models[modelKey()]=Lab.createModel(mode,document.getElementById("seed").value,{wordIndices:Lab.trainingSets[dataset],encoderType});arbitrary=null;};
  const ensureModel=()=>{if(!models[modelKey()])resetModel();arbitrary=null;};
  const getModel=()=>models[modelKey()];
  function update() {
    const model=getModel(), info=Lab.modeInfo[mode], performance=Lab.performance(model);
    document.getElementById("mode-description").textContent=info.description;
    document.getElementById("encoder-description").textContent=Lab.encoderInfo[encoderType].description;
    const status=document.getElementById("model-status"); status.textContent=busy?"Training":model.trained?"Trained":"Untrained"; status.className=`status ${busy?"training":model.trained?"trained":""}`;
    document.getElementById("loss-value").textContent=Lab.datasetLoss(model).toFixed(4);
    document.getElementById("exact-value").textContent=`${performance.exact}/${performance.count} (${(performance.exactRate*100).toFixed(0)}%)`;
    document.getElementById("training-description").textContent=`Full-batch gradient descent updates all ${model.wordIndices.length} examples together.`;
    document.getElementById("extra-label").textContent=mode==="image"?"Pixel accuracy":mode==="symbol"?"Character accuracy":"Model updates";
    document.getElementById("extra-value").textContent=mode==="autoencoder"?String(model.updates):`${(performance.auxiliaryRate*100).toFixed(1)}%`;
    document.getElementById("selected-word-label").textContent=Lab.words[selected];
    const coords=Lab.forward(model,Lab.inputFor(model,selected)).z;
    document.getElementById("selected-coords").textContent=`z₁ ${coords[0].toFixed(3)} · z₂ ${coords[1].toFixed(3)}`;
    const predictionStatus=document.getElementById("prediction-status"), result=Lab.exampleResult(model,selected), target=mode==="autoencoder"?Lab.words[selected]:mode==="symbol"?Lab.symbolTargets[selected]:Lab.imageTargets[selected];
    const correct=mode==="image"?result.prediction.every((v,i)=>v===target[i]):result.prediction===target;
    predictionStatus.textContent=model.trained?(correct?"Correct":"Incorrect"):"Untrained";predictionStatus.className=`status ${model.trained?(correct?"trained":""):""}`;
    document.getElementById("viz-panels").classList.toggle("horizontal",horizontal);
    document.querySelector(".main-grid").classList.toggle("horizontal",horizontal);
    Lab.renderLossChart(model,horizontal); Lab.renderLatent(model,selected,index=>{selected=index;arbitrary=null;update();},z=>{arbitrary=z;renderArbitrary();});
    renderArbitrary();
    Lab.renderExamples(model,selected,index=>{selected=index;arbitrary=null;update();});
    Lab.renderOutput(model,selected); Lab.renderInspector(model,selected,index=>{selected=index;arbitrary=null;update();});
    const train=document.getElementById("train-btn"), step=document.getElementById("step-btn"), reset=document.getElementById("reset-btn");train.disabled=step.disabled=reset.disabled=busy;
    document.getElementById("dataset").disabled=document.getElementById("encoder-type").disabled=busy;
    document.querySelectorAll(".mode-tab").forEach(button=>button.disabled=busy);
  }
  function renderArbitrary() {
    if(!arbitrary){document.getElementById("arbitrary-output").textContent="Click an empty location in the chart.";return;}
    const z=arbitrary, model=getModel(), {output}=Lab.decode(model,z), prediction=Lab.prediction(model,output);let html=`z = (${z.map(v=>v.toFixed(3)).join(", ")}) · `;
    if(mode==="autoencoder")html+=`most likely word: <b>${Lab.escape(prediction)}</b> <span class="muted">(${(Math.max(...output)*100).toFixed(1)}%)</span>`;
    else if(mode==="symbol")html+=`decoded symbols: <b>${Lab.escape(prediction)}</b>`;
    else html+=`decoded image ${output.map(v=>v>=.5?"■":"□").join(" ")} · probabilities ${output.map(v=>v.toFixed(2)).join(" ")}`;
    document.getElementById("arbitrary-output").innerHTML=html;
  }
  document.querySelectorAll(".mode-tab").forEach(button=>button.addEventListener("click",()=>{
    if(busy)return;mode=button.dataset.mode;document.querySelectorAll(".mode-tab").forEach(tab=>{const active=tab===button;tab.classList.toggle("active",active);tab.setAttribute("aria-selected",String(active));});
    ensureModel();update();
  }));
  document.getElementById("dataset").addEventListener("change",event=>{
    if(busy)return;dataset=event.target.value;const words=Lab.trainingSets[dataset];selected=words.includes(selected)?selected:words[0];
    ensureModel();update();
  });
  document.getElementById("encoder-type").addEventListener("change",event=>{if(busy)return;encoderType=event.target.value;ensureModel();update();});
  document.getElementById("layout-toggle").addEventListener("click",event=>{horizontal=!horizontal;event.currentTarget.setAttribute("aria-pressed",String(horizontal));event.currentTarget.textContent=horizontal?"Use stacked layout":"Show side by side";update();});
  document.getElementById("decoder-weights-toggle").addEventListener("click",event=>{const shown=Lab.display.decoderWeights=!Lab.display.decoderWeights;event.currentTarget.setAttribute("aria-pressed",String(shown));event.currentTarget.textContent=shown?"Hide decoder weights":"Show decoder weights";update();});
  document.getElementById("bias-diagram-toggle").addEventListener("change",event=>{Lab.display.biasInDiagram=event.target.checked;update();});
  document.getElementById("bias-matrix-format").addEventListener("change",event=>{Lab.display.biasAsW0=event.target.value==="w0";update();});
  document.getElementById("step-btn").addEventListener("click",()=>{Lab.trainStep(getModel(),rate());update();});
  document.getElementById("train-btn").addEventListener("click",async()=>{busy=true;update();const count=Math.max(1,Math.min(10000,Number(document.getElementById("epochs").value)||100));await Lab.trainMany(getModel(),count,rate(),update);busy=false;update();});
  document.getElementById("reset-btn").addEventListener("click",()=>{resetModel();update();});
  function rate(){return Math.max(.0001,Math.min(2,Number(document.getElementById("learning-rate").value)||.05));}
  document.getElementById("seed").addEventListener("change",()=>{if(!busy){resetModel();update();}});
  document.getElementById("learning-rate").addEventListener("change",()=>{const n=Number(document.getElementById("learning-rate").value);if(!Number.isFinite(n)||n<=0)document.getElementById("learning-rate").value="0.05";});
  ensureModel();
  const checkResults=Object.keys(Lab.modeInfo).flatMap(task=>Object.keys(Lab.encoderInfo).flatMap(type=>Object.values(Lab.trainingSets).flatMap(wordIndices=>Lab.gradientCheck(task,{encoderType:type,wordIndices}))));
  const maxError=Math.max(...checkResults.map(result=>result.relativeError));
  document.getElementById("extra-value").title=`Gradient check maximum relative error: ${maxError.toExponential(2)}`;
  update();
};
document.addEventListener("DOMContentLoaded",Lab.init);
