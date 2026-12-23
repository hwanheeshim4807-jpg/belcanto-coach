/* bc-67 마이크 모으기(AudioWorklet) — 화면이 바빠도 표본이 덮이거나 빠지지 않게 소리 쪽에서 모아 순서대로 보냄. 부르는 곳: js/v3wire.js BCCap
   보냄 {n:차례, d:Float32Array(size)} · 'flush'를 받으면 남은 조각까지 보내고 {end:1} · 'stop'이면 바로 끝 */
class BCCapProc extends AudioWorkletProcessor {
  constructor(o){
    super();
    this.size = (o && o.processorOptions && o.processorOptions.size) || 2048;
    this.b = new Float32Array(this.size); this.w = 0; this.n = 0; this.off = false;
    this.port.onmessage = (e) => {
      if (this.off) return;
      if (e.data === 'flush'){ if (this.w) this.send(this.b.slice(0, this.w)); this.port.postMessage({ end: 1 }); }
      this.off = true;
    };
  }
  send(d){ this.port.postMessage({ n: this.n++, d: d }, [d.buffer]); }
  process(inputs, outputs){
    if (this.off) return false;
    const x = inputs[0] && inputs[0][0], L = x ? x.length : ((outputs[0] && outputs[0][0] && outputs[0][0].length) || 128);
    let i = 0;
    while (i < L){
      const k = Math.min(L - i, this.size - this.w);
      if (x) this.b.set(k === L ? x : x.subarray(i, i + k), this.w); /* 이어진 소리가 없으면 0(무음)으로 자리를 지킴 */
      this.w += k; i += k;
      if (this.w === this.size){ this.send(this.b); this.b = new Float32Array(this.size); this.w = 0; }
    }
    return true;
  }
}
registerProcessor('bc-cap', BCCapProc);
