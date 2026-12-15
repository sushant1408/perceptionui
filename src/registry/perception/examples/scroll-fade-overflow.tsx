const members = ["Ava Lindqvist", "Marcus Thorne-Okonkwo", "Priya Raman"];

export default function ScrollFadeOverflow() {
  return (
    <div className="w-64 rounded-lg border">
      <div className="scroll-fade h-40 overflow-y-auto p-4">
        <ul className="flex flex-col gap-3 text-sm">
          {members.map((member) => (
            <li key={member}>{member}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
