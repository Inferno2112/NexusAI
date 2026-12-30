import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { api } from "../lib/api";

type Role = "owner" | "admin" | "member";
type Workspace = { id: string; name: string };
type Organization = Workspace & { role: Role };
type Member = { userId: string; name: string; role: Role };

const root = "/organizations";
const field = "min-w-0 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2";
const button = "rounded-lg bg-violet-600 px-3 py-2 text-sm hover:bg-violet-500";
const link = "text-sm text-violet-300 hover:underline";

function errorMessage(error: unknown) {
    return isAxiosError(error) && error.response?.data?.message ||
        "Could not reach the server. Please try again.";
}

async function list<T>(path: string, signal: AbortSignal): Promise<T[]> {
    const response = await api.get<{ data: T[] }>(path, { signal });
    return response.data.data;
}

export default function Organizations({ userId }: { userId: string }) {
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [selected, setSelected] = useState("");
    const [revision, setRevision] = useState(0);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const current = organizations.find(item => item.id === selected) ?? organizations[0];

    useEffect(() => {
        const controller = new AbortController();
        list<Organization>(root, controller.signal)
            .then(rows => {
                if (!controller.signal.aborted) setOrganizations(rows);
            })
            .catch(reason => {
                if (!controller.signal.aborted) setError(errorMessage(reason));
            });
        return () => controller.abort();
    }, [revision]);

    async function mutate(method: string, path: string, data?: object, form?: HTMLFormElement) {
        setBusy(true);
        setError("");
        try {
            const result = await api.request({ method, url: path, data });
            if (path === root) setSelected(result.data.data.id);
            form?.reset();
        } catch (reason) {
            setError(errorMessage(reason));
        } finally {
            setRevision(value => value + 1);
            setBusy(false);
        }
    }

    return (
        <fieldset disabled={busy} className="mt-8 max-w-3xl space-y-5 rounded-xl border border-zinc-800 bg-zinc-900 p-6 disabled:opacity-70">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Organizations</h2>
                <button className={link} onClick={() => { setError(""); setRevision(revision + 1); }}>Reload</button>
            </div>
            <form className="flex flex-wrap gap-2" onSubmit={event => {
                event.preventDefault();
                const form = event.currentTarget;
                void mutate("post", root, { name: new FormData(form).get("name") }, form);
            }}>
                <input className={field} required maxLength={100} name="name" aria-label="Organization name" placeholder="Organization name" />
                <button className={button}>Create organization</button>
            </form>
            {error && <p role="alert" className="text-red-300">{error}</p>}
            {current && <>
                <select className={field + " w-full"} aria-label="Current organization" value={current.id}
                    onChange={event => { setError(""); setSelected(event.target.value); }}>
                    {organizations.map(org => <option key={org.id} value={org.id}>{org.name} · {org.role}</option>)}
                </select>
                <Details key={current.id + revision} org={current} userId={userId} mutate={mutate} />
            </>}
        </fieldset>
    );
}

type DetailsProps = {
    org: Organization;
    userId: string;
    mutate: (method: string, path: string, data?: object, form?: HTMLFormElement) => Promise<void>;
};

function Details({ org, userId, mutate }: DetailsProps) {
    const path = root + "/" + org.id;
    const spaces = path + "/workspaces";
    const members = path + "/members";
    const owner = org.role === "owner";
    const manager = org.role !== "member";
    const [rows, setRows] = useState<[Workspace[], Member[]]>();
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        Promise.all([list<Workspace>(spaces, controller.signal), list<Member>(members, controller.signal)])
            .then(setRows)
            .catch(reason => {
                if (!controller.signal.aborted) setError(errorMessage(reason));
            });
        return () => controller.abort();
    }, [spaces, members]);

    function rename(url: string, previous: string) {
        const name = window.prompt("New name", previous)?.trim();
        if (name && name !== previous) void mutate("patch", url, { name });
    }

    function remove(url: string, question: string) {
        if (window.confirm(question)) void mutate("delete", url);
    }

    if (error) return <p role="alert">{error}</p>;
    if (!rows) return <p role="status">Loading organization…</p>;

    return <>
        {owner && <button className={link} onClick={() => rename(path, org.name)}>Rename organization</button>}
        <h3 className="font-semibold">Workspaces</h3>
        {manager && <form className="flex flex-wrap gap-2" onSubmit={event => {
            event.preventDefault();
            const form = event.currentTarget;
            void mutate("post", spaces, { name: new FormData(form).get("name") }, form);
        }}>
            <input className={field} required name="name" maxLength={100} aria-label="Workspace name" placeholder="Workspace name" />
            <button className={button}>Create workspace</button>
        </form>}
        {!rows[0].length && <p className="text-zinc-400">No workspaces yet.</p>}
        {rows[0].map(space => <div key={space.id} className="flex flex-wrap gap-4">
            <span className="mr-auto break-all">{space.name}</span>
            {manager && <>
                <button className={link} onClick={() => rename(spaces + "/" + space.id, space.name)}>Rename</button>
                <button className={link} onClick={() => remove(spaces + "/" + space.id, `Delete workspace “${space.name}”?`)}>Delete</button>
            </>}
        </div>)}
        <h3 className="border-t border-zinc-700 pt-5 font-semibold">Members</h3>
        {manager && <form className="flex flex-wrap gap-2" onSubmit={event => {
            event.preventDefault();
            const form = event.currentTarget;
            void mutate("post", members, Object.fromEntries(new FormData(form)), form);
        }}>
            <input className={field} type="email" name="email" required maxLength={255} aria-label="Registered email" placeholder="Registered email" />
            {owner && <select className={field} name="role" aria-label="New member role">
                <option value="member">Member</option><option value="admin">Admin</option>
            </select>}
            <button className={button}>Add member</button>
        </form>}
        {rows[1].map(person => {
            const url = members + "/" + person.userId;
            const self = userId === person.userId;
            return <div key={person.userId} className="flex flex-wrap items-center gap-4">
                <span className="mr-auto break-all">{person.name}{self && " (you)"} · {person.role}</span>
                {owner && !self && <button className={link} onClick={() => mutate("patch", url, {
                    role: person.role === "admin" ? "member" : "admin"
                })}>{person.role === "admin" ? "Make member" : "Make admin"}</button>}
                {person.role !== "owner" && (self || owner || (manager && person.role === "member")) &&
                    <button className={link} onClick={() => remove(url, self ? "Leave this organization?" : `Remove ${person.name}?`)}>
                        {self ? "Leave" : "Remove"}
                    </button>}
            </div>;
        })}
        {owner && <button className="text-sm text-red-300" onClick={() =>
            remove(path, `Permanently delete “${org.name}” and all its workspaces and memberships?`)
        }>Delete organization</button>}
    </>;
}
