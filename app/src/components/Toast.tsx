export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="fixed top-16 inset-x-0 z-50 flex justify-center pointer-events-none px-4">
      <div className="bg-[#262320] text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-lg">
        {message}
      </div>
    </div>
  );
}
