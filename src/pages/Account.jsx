import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useFavorites } from "../context/FavoritesContext";
import { supabase } from "../supabase";
import { JournalContext, guestEntries, useSaved } from "../travel/useSaved";
import { importMissing, tripsKey } from "../travel/journalStore";
import "./account.css";

export default function Account() {
  const { t } = useTranslation();
  const { user, recovery, ids, status, canImport, importGuest } = useFavorites();
  const cloud = useContext(JournalContext);
  const [name, rename] = useSaved("voya-name", "");
  const [forgot, setForgot] = useState(false);
  const [changePassword, setChangePassword] = useState(recovery);
  const [guest] = useState(() => {
    try { return guestEntries(); } catch { return {}; }
  });
  const missing = cloud && Object.keys(guest).length > 0 && importMissing(cloud.entries, guest) !== cloud.entries;
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function run(action) {
    setBusy(true);
    setNotice("");
    try {
      setNotice(await action());
    } catch {
      setNotice("account.failure");
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const credentials = { email: form.get("email").trim(), password: form.get("password") };
    run(async () => {
      if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(credentials.email, {
          redirectTo: location.origin + "/account",
        });
        return error ? "account.failure" : "cloud.sent";
      }
      const { data, error } = register
        ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: location.origin + "/account" } })
        : await supabase.auth.signInWithPassword(credentials);
      if (error) return register ? "account.failure" : "account.invalid";
      if (!data.session) {
        setRegister(false);
        return "account.confirm";
      }
      return "";
    });
  }

  return (
    <main className="account">
      <h1>{t("nav.account")}</h1>
      {!supabase ? <p>{t("account.offline")}</p> : user === undefined ? <p>{t("common.loading")}</p> : user ? (
        <>
          <p>{user.email}</p>
          <button className="account-link" disabled={busy} aria-expanded={changePassword}
            onClick={() => setChangePassword(!changePassword)}>{t("cloud.password")}</button>
          {changePassword && <form onSubmit={event => {
            event.preventDefault();
            const password = new FormData(event.currentTarget).get("newPassword");
            run(async () => {
              const { error } = await supabase.auth.updateUser({ password });
              if (error) return "account.failure";
              setChangePassword(false);
              return "cloud.changed";
            });
          }}>
            <label>{t("cloud.newPassword")}
              <input name="newPassword" required minLength={8} autoComplete="new-password" type="password" />
            </label>
            <small>{t("account.minimum")}</small>
            <button className="place-button" disabled={busy}>{t("cloud.password")}</button>
          </form>}
          <label>{t("journal.name")}
            <input value={name} maxLength={38} onChange={e => rename(e.target.value)} />
          </label>
          <p role="status">{t("cloud." + cloud.status)}</p>
          <Link to="/planner">{t("planner.title")} · {cloud.entries[tripsKey]?.length ?? 0}</Link>
          <Link to="/budget">{t("nav.budget")}</Link>
          {missing && <>
            <p>{t("cloud.importHint")}</p>
            <button className="place-button" disabled={busy || cloud.dirty}
              onClick={() => cloud.store.update(data => importMissing(data, guest))}>
              {t("cloud.import")}
            </button>
          </>}
          <Link to="/favorites">{t("nav.favorites")} · {status === "ready" ? ids.length : "…"}</Link>
          <p>{t(status === "error" ? "account.syncError" : "account.sync")}</p>
          {canImport && <button className="place-button" disabled={busy} onClick={() =>
            run(async () => await importGuest() ? "account.imported" : "account.syncError")
          }>{t("account.import")}</button>}
          <button className="account-link" disabled={busy || cloud.dirty} onClick={() =>
            run(async () => (await supabase.auth.signOut({ scope: "local" })).error ? "account.failure" : "")
          }>{t("account.logout")}</button>
        </>
      ) : (
        <>
          <p>{t("account.sync")}</p>
          <form onSubmit={submit}>
            <label>Email<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
            {!forgot && <label>{t("account.password")}<input name="password" type="password" required
              minLength={register ? 8 : 1} autoComplete={register ? "new-password" : "current-password"} /></label>}
            {register && <small>{t("account.minimum")}</small>}
            <button type="submit" className="place-button" disabled={busy}>
              {t(forgot ? "cloud.reset" : register ? "account.register" : "account.login")}
            </button>
          </form>
          {!register && <button className="account-link" disabled={busy}
            onClick={() => { setForgot(!forgot); setNotice(""); }}>
            {t(forgot ? "account.login" : "cloud.forgot")}
          </button>}
          {!forgot && <button className="account-link" disabled={busy} onClick={() => {
            setRegister(!register);
            setNotice("");
          }}>{t(register ? "account.login" : "account.register")}</button>}
        </>
      )}
      {notice && <p role="status">{t(notice)}</p>}
      <Link to="/privacy">{t("nav.privacy")}</Link>
    </main>
  );
}
