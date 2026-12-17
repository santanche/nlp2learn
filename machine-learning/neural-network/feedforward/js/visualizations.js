window.Lab = window.Lab || {};
Lab.escape = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
Lab.renderLossChart = function(model, horizontal=false) {
  const svg = document.getElementById("loss-chart"), w = 720, h = horizontal ? 430 : 190, left = 54, right = 18, top = 16, bottom = 34; let history = model.lossHistory;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  if (!history.length) history = [Lab.datasetLoss(model)];
  let values = history.length > 120 ? history.filter((_, i) => i % Math.ceil(history.length / 120) === 0 || i === history.length - 1) : history;
  const max = Math.max(...values, 1e-6), min = Math.min(...values, 0), x = i => left + i / Math.max(1, values.length - 1) * (w - left - right), y = v => top + (max - v) / Math.max(1e-6, max - min) * (h - top - bottom);
  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  svg.innerHTML = `<line class="gridline" x1="${left}" y1="${top}" x2="${w-right}" y2="${top}"/><line class="gridline" x1="${left}" y1="${(top+h-bottom)/2}" x2="${w-right}" y2="${(top+h-bottom)/2}"/><line class="axis" x1="${left}" y1="${top}" x2="${left}" y2="${h-bottom}"/><line class="axis" x1="${left}" y1="${h-bottom}" x2="${w-right}" y2="${h-bottom}"/><polyline points="${points}" fill="none" stroke="#087f78" stroke-width="2.5"/><text x="${left-8}" y="${top+4}" text-anchor="end">${max.toFixed(2)}</text><text x="${left-8}" y="${h-bottom+4}" text-anchor="end">${min.toFixed(2)}</text><text x="${(left+w-right)/2}" y="${h-7}" text-anchor="middle">Epoch</text><text x="15" y="${h/2}" transform="rotate(-90 15 ${h/2})" text-anchor="middle">Training loss</text><text x="${w-right}" y="${h-bottom+20}" text-anchor="end">${model.updates} updates</text>`;
};
Lab.renderLatent = function(model, selected, onSelect, onArbitrary) {
  const svg = document.getElementById("latent-chart"), w = 680, h = 430, pad = { l: 58, r: 26, t: 30, b: 50 }, coords = model.wordIndices.map(i => ({ index: i, z: Lab.forward(model, Lab.inputFor(model, i)).z }));
  let minX = Math.min(...coords.map(c => c.z[0])), maxX = Math.max(...coords.map(c => c.z[0])), minY = Math.min(...coords.map(c => c.z[1])), maxY = Math.max(...coords.map(c => c.z[1]));
  const dx = Math.max(0.5, maxX - minX) * .18, dy = Math.max(.5, maxY - minY) * .18; minX -= dx; maxX += dx; minY -= dy; maxY += dy;
  const sx = x => pad.l + (x - minX) / (maxX - minX) * (w - pad.l - pad.r), sy = y => h - pad.b - (y - minY) / (maxY - minY) * (h - pad.t - pad.b);
  let content = `<rect class="plot-hit" x="${pad.l}" y="${pad.t}" width="${w-pad.l-pad.r}" height="${h-pad.t-pad.b}"/>`;
  for (let i=0;i<=4;i++) { const xx=pad.l+i*(w-pad.l-pad.r)/4, yy=pad.t+i*(h-pad.t-pad.b)/4, vx=minX+i*(maxX-minX)/4, vy=maxY-i*(maxY-minY)/4; content += `<line class="gridline" x1="${xx}" y1="${pad.t}" x2="${xx}" y2="${h-pad.b}"/><text x="${xx}" y="${h-pad.b+18}" text-anchor="middle">${vx.toFixed(2)}</text><line class="gridline" x1="${pad.l}" y1="${yy}" x2="${w-pad.r}" y2="${yy}"/><text x="${pad.l-8}" y="${yy+4}" text-anchor="end">${vy.toFixed(2)}</text>`; }
  content += `<line class="axis" x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${h-pad.b}"/><line class="axis" x1="${pad.l}" y1="${h-pad.b}" x2="${w-pad.r}" y2="${h-pad.b}"/><text x="${(pad.l+w-pad.r)/2}" y="${h-8}" text-anchor="middle">z₁</text><text x="17" y="${h/2}" transform="rotate(-90 17 ${h/2})" text-anchor="middle">z₂</text>`;
  coords.forEach(({index,z})=>{const cx=sx(z[0]),cy=sy(z[1]);content+=`<g class="latent-point" data-index="${index}" tabindex="0" role="button" aria-label="Select ${Lab.words[index]}"><circle class="point ${selected===index?"selected":""}" cx="${cx}" cy="${cy}" r="${selected===index?8:6}"/><text class="point-label" x="${cx+9}" y="${cy-8}">${Lab.words[index]}</text></g>`;});
  svg.innerHTML=content;
  svg.querySelectorAll(".latent-point").forEach(node=>{node.addEventListener("click",e=>{e.stopPropagation();onSelect(+node.dataset.index);});node.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect(+node.dataset.index);}});});
  svg.querySelector(".plot-hit").addEventListener("click",e=>{const rect=svg.getBoundingClientRect(), vbX=(e.clientX-rect.left)/rect.width*w, vbY=(e.clientY-rect.top)/rect.height*h; if(vbX<pad.l||vbX>w-pad.r||vbY<pad.t||vbY>h-pad.b)return;onArbitrary([minX+(vbX-pad.l)/(w-pad.l-pad.r)*(maxX-minX),maxY-(vbY-pad.t)/(h-pad.t-pad.b)*(maxY-minY)]);});
};
Lab.renderTarget = function(mode,index) {
  if(mode==="image") return `<div class="pixel-grid">${Lab.imageTargets[index].map(bit=>`<i class="pixel ${bit?"black":"white"}"></i>`).join("")}</div>`;
  return Lab.escape(mode==="autoencoder"?Lab.words[index]:Lab.symbolTargets[index]);
};
Lab.renderExamples = function(model, selected, choose) {
  document.querySelector(".decoder-weight-heading").hidden=!Lab.display.decoderWeights;
  document.getElementById("example-rows").innerHTML=model.wordIndices.map(i=>{const word=Lab.words[i],r=Lab.exampleResult(model,i),correct=model.mode==="image"?r.prediction.every((v,j)=>v===r.target[j]):r.prediction===(model.mode==="autoencoder"?word:Lab.symbolTargets[i]);let pred=model.mode==="image"?`<span class="mini-pixels">${r.prediction.map(v=>`<i class="${v?"on":""}"></i>`).join("")}</span>`:Lab.escape(r.prediction);const decoder=Lab.decoderWeightsForWord(model,i);return `<tr data-index="${i}" class="${selected===i?"selected":""}"><td>${word}</td><td>${Lab.renderTarget(model.mode,i)}</td><td>(${r.z.map(v=>v.toFixed(2)).join(", ")})</td><td class="decoder-weight-cell" ${Lab.display.decoderWeights?"":"hidden"}>${decoder}</td><td>${pred}</td><td class="${correct?"correct":"incorrect"}">${correct?"Correct":"Incorrect"}</td></tr>`;}).join("");
  document.querySelectorAll("#example-rows tr").forEach(row=>row.addEventListener("click",()=>choose(+row.dataset.index)));
};
// Decoder weights of the word's target outputs: (w₁, w₂), or (w₀, w₁, w₂) when the bias is displayed as w₀.
Lab.decoderWeightsForWord = function(model,index) {
  const values=row=>`(${[...(Lab.display.biasAsW0?[model.decoderBias[row]]:[]),...model.decoder[row]].map(v=>v.toFixed(2)).join(", ")})`;
  if(model.mode==="autoencoder") return `${Lab.words[index]}: ${values(model.wordIndices.indexOf(index))}`;
  if(model.mode==="symbol") return Lab.symbolTargets[index].split("").map((symbol,pos)=>`p${pos+1} ${Lab.escape(symbol)}: ${values(pos*Lab.symbols.length+Lab.symbols.indexOf(symbol))}`).join(" · ");
  return Lab.imageTargets[index].map((bit,pixel)=>`p${pixel+1}${bit?"*":"_"}: ${values(pixel)}`).join(" · ");
};
Lab.renderDistribution = function(output, labels) {return `<div class="distribution">${output.map((p,i)=>`<div class="prob-row"><span>${Lab.escape(labels[i])}</span><span class="bar"><i style="width:${(p*100).toFixed(1)}%"></i></span><span>${p.toFixed(3)}</span></div>`).join("")}</div>`;};
Lab.renderOutput = function(model,index) {
  const r=Lab.exampleResult(model,index), mode=model.mode; let detail="";
  if(mode==="autoencoder") detail=`<div class="target-prediction"><div class="output-card"><h3>Input / target</h3><div class="big-output">${Lab.words[index]}</div></div><div class="output-card"><h3>Reconstructed word</h3><div class="big-output">${Lab.escape(r.prediction)}</div><b class="${r.prediction===Lab.words[index]?"correct":"incorrect"}">${r.prediction===Lab.words[index]?"Correct":"Incorrect"}</b></div></div><h3>Probability for each word</h3>${Lab.renderDistribution(r.output,Lab.outputLabels(model))}`;
  if(mode==="symbol") detail=`<div class="target-prediction"><div class="output-card"><h3>Target symbols</h3><div class="big-output">${Lab.symbolTargets[index]}</div></div><div class="output-card"><h3>Predicted symbols</h3><div class="big-output">${Lab.escape(r.prediction)}</div><b class="${r.prediction===Lab.symbolTargets[index]?"correct":"incorrect"}">${r.prediction===Lab.symbolTargets[index]?"Correct":"Incorrect"}</b></div></div><div class="inspect-grid"><div><h3>Position 1 probabilities</h3>${Lab.renderDistribution(r.output.slice(0,8),Lab.symbols)}</div><div><h3>Position 2 probabilities</h3>${Lab.renderDistribution(r.output.slice(8,16),Lab.symbols)}</div></div>`;
  if(mode==="image") {const pixelGrid=bits=>`<div class="pixel-grid">${bits.map(bit=>`<i class="pixel ${bit?"black":"white"}"></i>`).join("")}</div>`;const correct=r.prediction.reduce((n,v,j)=>n+ +(v===r.target[j]),0);detail=`<div class="target-prediction"><div class="output-card"><h3>Target image</h3>${pixelGrid(r.target)}</div><div class="output-card"><h3>Predicted image</h3>${pixelGrid(r.prediction)}<b class="${correct===9?"correct":"incorrect"}">${correct===9?"Exact image":"Not an exact image"}</b></div></div><p class="note">Pixel accuracy: ${correct}/9 (${(correct/9*100).toFixed(1)}%) · Example loss: ${r.loss.toFixed(4)}</p><h3>Pixel probabilities (row-major)</h3><div class="pixel-prob">${r.output.map(v=>v.toFixed(2)).join(" · ")}</div>`;}
  document.getElementById("output-detail").innerHTML=detail;
};
Lab.subscript = number => String(number).replace(/\d/g, digit => "₀₁₂₃₄₅₆₇₈₉"[digit]);
// A weight matrix and its bias. Each column is headed by the weight's name and by the value it multiplies.
// The bias is either a separate vector or the first column, w₀, which multiplies a constant 1.
Lab.renderMatrix = function({ symbol, biasSymbol, weights, bias, inputs, outputs }) {
  const merged=Boolean(bias)&&Lab.display.biasAsW0, cell=(v,isBias)=>`<td class="${isBias?"bias-cell":""}">${v.toFixed(2)}</td>`;
  const head=`${merged?'<th class="bias-cell">w₀<span>1</span></th>':""}${inputs.map((name,j)=>`<th>w${Lab.subscript(j+1)}<span>${Lab.escape(name)}</span></th>`).join("")}`;
  const rows=weights.map((row,i)=>`<tr><th>${Lab.escape(outputs[i])}</th>${merged?cell(bias[i],true):""}${row.map(v=>cell(v,false)).join("")}</tr>`).join("");
  const table=(title,header,body)=>`<div class="matrix"><h4>${title}</h4><div class="table-scroll"><table><thead><tr><th></th>${header}</tr></thead><tbody>${body}</tbody></table></div></div>`;
  const separate=bias&&!merged?table(`${biasSymbol} (${bias.length})`,'<th class="bias-cell">bias<span>+</span></th>',bias.map((v,i)=>`<tr><th>${Lab.escape(outputs[i])}</th>${cell(v,true)}</tr>`).join("")):"";
  return `<div class="matrix-group">${table(`${symbol} (${weights.length} × ${inputs.length+ +merged})`,head,rows)}${separate}</div>`;
};
Lab.renderInspector = function(model,index,onSelectWord) {
  const pass=Lab.forward(model,Lab.inputFor(model,index)), target=Lab.targetFor(model,index), kind=Lab.modeInfo[model.mode].kind;
  const inputSize=model.wordIndices.length, outputSize=model.decoder.length, linear=model.encoderType==="linear", w0=Lab.display.biasAsW0, position=model.wordIndices.indexOf(index)+1, column=`w${Lab.subscript(position)}`;
  document.getElementById("inspector-summary").textContent=`Input ${inputSize} → encoder 2 → decoder ${outputSize}`;
  document.getElementById("architecture").innerHTML=`<div class="layer"><b>Input</b>${inputSize} one-hot values</div><div class="layer"><b>Encoder · ${Lab.encoderInfo[model.encoderType].name}</b>${inputSize} → 2</div><div class="layer"><b>Latent</b>2 values</div><div class="layer"><b>Decoder · linear + bias</b>2 → ${outputSize}</div><div class="layer"><b>${kind}</b>${model.mode==="image"?"9 pixel probabilities":model.mode==="symbol"?"2 × 8 symbol probabilities":`${outputSize} word probabilities`}</div>`;
  const selects=`The input is one-hot, so the encoder selects column ${column} of Wₑ for <b>${Lab.words[index]}</b>`;
  const explanation=linear?`${selects}. There is no bias or activation function, so that column <b>is</b> the embedding.`:w0?`${selects}, and the constant x₀ = 1 selects the bias column w₀. The embedding is tanh(w₀ + ${column}).`:`${selects}; the bias is then added. The embedding is tanh(${column} + bₑ).`;
  const format=(values,digits)=>values.map(v=>v.toFixed(digits)).join(", ");
  document.getElementById("forward-inspector").innerHTML=`<p class="explain-onehot">${explanation}</p><div class="codebox">Input x:     [${[...(w0&&!linear?["x₀=1"]:[]),...pass.input].join(", ")}]
Encoder a:   [${format(pass.encoderPre,4)}]
Embedding z: [${format(pass.z,4)}]${w0?`
Decoder in:  [z₀=1, ${format(pass.z,4)}]`:""}
Decoder a:   [${format(pass.decoderPre,3)}]
Output:      [${format(pass.output,3)}]
Target:      [${target.join(", ")}]
Example loss: ${Lab.lossFor(model.mode,pass.output,target).toFixed(5)}</div>`;
  document.getElementById("weight-inspector").innerHTML=(linear?'<p class="explain-onehot">The linear encoder has no bias: each column of Wₑ is a word embedding. Only the decoder has a bias.</p>':"")
    +Lab.renderMatrix({symbol:"Wₑ",biasSymbol:"bₑ",weights:model.encoder,bias:model.encoderBias,inputs:model.wordIndices.map(i=>Lab.words[i]),outputs:["z₁","z₂"]})
    +Lab.renderMatrix({symbol:"W_d",biasSymbol:"b_d",weights:model.decoder,bias:model.decoderBias,inputs:["z₁","z₂"],outputs:Lab.outputLabels(model)});
  Lab.renderNetworkDiagram(model,index,pass,onSelectWord);
};
Lab.renderNetworkDiagram = function(model,index,pass,onSelectWord) {
  const svg=document.getElementById("network-diagram"), inputX=130, latentX=490, outputX=825, yTop=58, yBottom=548;
  const spread=(count)=>count===1?[305]:Array.from({length:count},(_,i)=>yTop+i*(yBottom-yTop)/(count-1));
  // When displayed, a bias node takes the first position of the layer that feeds it, like w₀ in the matrices.
  const showBias=Lab.display.biasInDiagram, encoderBiasShown=showBias&&Boolean(model.encoderBias);
  const withBias=(count,shown)=>{const ys=spread(count+ +shown);return shown?{bias:ys[0],nodes:ys.slice(1)}:{bias:null,nodes:ys};};
  const inputLayer=withBias(model.wordIndices.length,encoderBiasShown), hiddenLayer=withBias(2,showBias), inputYs=inputLayer.nodes, hiddenYs=hiddenLayer.nodes, outputYs=spread(model.decoder.length);
  const outputLabels=Lab.outputLabels(model), esc=Lab.escape, edges=[];
  // The scale always includes the biases, so showing or hiding them does not change the other connections.
  const maxInputContribution=Math.max(...model.encoder.flatMap(row=>row.map((weight,i)=>Math.abs(weight*pass.input[i]))),...(model.encoderBias||[]).map(Math.abs));
  const maxOutputContribution=Math.max(...model.decoder.flatMap(row=>row.map((weight,h)=>Math.abs(weight*pass.z[h]))),...model.decoderBias.map(Math.abs));
  const edgeMarkup=(x1,y1,x2,y2,value,max,name="Weighted contribution")=>{const strength=Math.abs(value),ratio=max?strength/max:0;return `<line class="diagram-edge ${value<0?"negative":"positive"}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${(.45+2.5*ratio).toFixed(2)}" stroke-opacity="${(.07+.78*ratio).toFixed(2)}"><title>${name}: ${value.toFixed(4)}</title></line>`;};
  model.encoder.forEach((row,h)=>row.forEach((weight,i)=>edges.push(edgeMarkup(inputX+11,inputYs[i],latentX-12,hiddenYs[h],weight*pass.input[i],maxInputContribution))));
  model.decoder.forEach((row,o)=>row.forEach((weight,h)=>edges.push(edgeMarkup(latentX+12,hiddenYs[h],outputX-11,outputYs[o],weight*pass.z[h],maxOutputContribution))));
  if(encoderBiasShown) model.encoderBias.forEach((bias,h)=>edges.push(edgeMarkup(inputX+11,inputLayer.bias,latentX-12,hiddenYs[h],bias,maxInputContribution,"Bias")));
  if(showBias) model.decoderBias.forEach((bias,o)=>edges.push(edgeMarkup(latentX+12,hiddenLayer.bias,outputX-11,outputYs[o],bias,maxOutputContribution,"Bias")));
  let nodes="";
  const biasNode=(x,y)=>`<g class="diagram-bias-node"><title>Bias: a constant input of 1</title><rect x="${x-13}" y="${y-13}" width="26" height="26" rx="5"/><text x="${x}" y="${y+4}" text-anchor="middle">+1</text><text class="diagram-label" x="${x-20}" y="${y+4}" text-anchor="end">bias</text></g>`;
  if(encoderBiasShown) nodes+=biasNode(inputX,inputLayer.bias);
  if(showBias) nodes+=biasNode(latentX,hiddenLayer.bias);
  model.wordIndices.forEach((wordIndex,position)=>{const value=pass.input[position], y=inputYs[position], opacity=value?1:.08;nodes+=`<g class="diagram-word-node" data-index="${wordIndex}" tabindex="0" role="button" aria-label="Select ${Lab.words[wordIndex]}"><circle class="diagram-node ${value?"":"inactive"}" cx="${inputX}" cy="${y}" r="10" fill="#168c7e" fill-opacity="${opacity}"/><text class="diagram-label" x="${inputX-18}" y="${y+4}" text-anchor="end">${Lab.words[wordIndex]}</text><text class="diagram-value" x="${inputX}" y="${y+25}" text-anchor="middle">${value.toFixed(0)}</text></g>`;});
  const zScale=Math.max(1,...pass.z.map(Math.abs));
  pass.z.forEach((value,i)=>{const opacity=.12+.82*Math.abs(value)/zScale,negative=value<0;nodes+=`<circle class="diagram-node ${negative?"negative-node":""}" cx="${latentX}" cy="${hiddenYs[i]}" r="13" fill="${negative?"#dc8b42":"#168c7e"}" fill-opacity="${opacity.toFixed(2)}"/><text class="diagram-value" x="${latentX}" y="${hiddenYs[i]+31}" text-anchor="middle">${value.toFixed(3)}</text>`;});
  pass.output.forEach((value,o)=>{const binary=model.mode==="image",fill=binary?(value>=.5?"#172b3a":"#fff"):"#168c7e",opacity=binary?1:(.08+.9*value);nodes+=`<circle class="diagram-node" cx="${outputX}" cy="${outputYs[o]}" r="${model.mode==="symbol"?8.5:10}" fill="${fill}" fill-opacity="${opacity.toFixed(2)}"/><text class="diagram-label" x="${outputX+17}" y="${outputYs[o]+4}">${esc(outputLabels[o])}</text><text class="diagram-value" x="${outputX+110}" y="${outputYs[o]+4}">${value.toFixed(2)}</text>`;});
  const inputHeading=`INPUT · ${model.wordIndices.length}`, latentHeading=`${model.encoderType.toUpperCase()} · 2`;
  const outputHeading=`${{autoencoder:"WORDS",symbol:"SYMBOLS",image:"PIXELS"}[model.mode]} · ${model.decoder.length}`;
  svg.innerHTML=`<text class="diagram-layer-label" x="${inputX}" y="25" text-anchor="middle">${inputHeading}</text><text class="diagram-layer-label" x="${latentX}" y="25" text-anchor="middle">${latentHeading}</text><text class="diagram-layer-label" x="${outputX}" y="25" text-anchor="middle">${outputHeading}</text>${edges.join("")}${nodes}`;
  svg.querySelectorAll(".diagram-word-node").forEach(node=>{node.addEventListener("click",()=>onSelectWord(+node.dataset.index));node.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();onSelectWord(+node.dataset.index);}});});
};
