import { useLlm } from '../state/LlmContext';

export default function UnsupportedScreen() {
  const { gpu } = useLlm();
  return (
    <div className="flex h-full flex-col items-center justify-center px-4 text-center">
      <div className="glass w-full max-w-lg rounded-[var(--radius-panel)] p-10">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-red-500/15 text-2xl">
          ⚠
        </div>
        <h1 className="text-2xl font-semibold text-white">
          WebGPU is required
        </h1>
        <p className="mt-3 text-sm text-white/55">
          {gpu?.reason ??
            'This browser does not support WebGPU, which Imaginarium needs to run Gemma locally.'}
        </p>
        <div className="mono mt-6 space-y-1 text-left text-[11px] text-white/40">
          <p>· Use Chrome or Edge 121+ (desktop)</p>
          <p>· Ensure hardware acceleration is enabled</p>
          <p>· On Linux, you may need to enable the Vulkan backend</p>
        </div>
      </div>
    </div>
  );
}
