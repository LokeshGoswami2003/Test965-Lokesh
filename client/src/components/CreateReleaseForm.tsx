import { useState } from "react";
import type { FormEvent } from "react";

type Props = {
  isCreating: boolean;
  onCreate: (payload: {
    name: string;
    dueDate: string;
    additionalInfo: string;
  }) => Promise<boolean>;
};

export function CreateReleaseForm({ isCreating, onCreate }: Props) {
  const [name, setName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const created = await onCreate({
      name,
      dueDate: new Date(dueDate).toISOString(),
      additionalInfo,
    });

    if (created) {
      setName("");
      setDueDate("");
      setAdditionalInfo("");
    }
  }

  return (
    <section className="create-card">
      <h2>New release</h2>
      <form onSubmit={handleSubmit} className="create-form">
        <input
          required
          placeholder="Release name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <input
          required
          type="datetime-local"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
        />
        <input
          placeholder="Additional info (optional)"
          value={additionalInfo}
          onChange={(event) => setAdditionalInfo(event.target.value)}
        />
        <button type="submit" disabled={isCreating}>
          {isCreating ? "Creating..." : "Create release"}
        </button>
      </form>
    </section>
  );
}
