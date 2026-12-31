import { useEffect, useRef, useState } from 'react';
import {
  Box, Paper, Typography, Grid, Button, Chip, TextField, Alert, LinearProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Stack, Divider, Switch,
} from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import api from '../api';
import BrandingEditor from '../components/BrandingEditor';
import { schoolLogoUrl } from '../branding';
import PasswordField from '../components/PasswordField';

const blank = { name: '', code: '', motto: '', crest_colour: '#C9A227' };
const blankAdmin = { full_name: '', email: '', password: '', position: '' };

export default function PlatformConsole() {
  const [schools, setSchools] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [newSchool, setNewSchool] = useState(blank);
  const [newLogo, setNewLogo] = useState(null);      // data URL preview
  const [newLogoName, setNewLogoName] = useState('');
  const newLogoRef = useRef(null);
  const [lockFor, setLockFor] = useState(null);
  const [lockReason, setLockReason] = useState('');
  const [adminFor, setAdminFor] = useState(null);
  const [admin, setAdmin] = useState(blankAdmin);
  const [editFor, setEditFor] = useState(null);
  const [brandFor, setBrandFor] = useState(null);
  const [editForm, setEditForm] = useState(blank);
  const [deleteFor, setDeleteFor] = useState(null);
  const [impact, setImpact] = useState(null);
  const [confirmCode, setConfirmCode] = useState('');
  /* Feature switches: the catalogue from the server, and the school being edited. */
  const [catalogue, setCatalogue] = useState([]);
  const [featuresFor, setFeaturesFor] = useState(null);
  const [offDraft, setOffDraft] = useState([]);

  async function load() {
    setBusy(true); setError('');
    api.get('/platform/features').then((r) => setCatalogue(r.data)).catch(() => {});
    try { setSchools((await api.get('/platform/schools')).data); }
    catch (e) { setError(e.response?.data?.error || 'Could not load schools'); }
    finally { setBusy(false); }
  }
  useEffect(() => { load(); }, []);

  function pickNewLogo(f) {
    setError('');
    if (!f) return;
    if (f.size > 512 * 1024) {
      setError(`That image is ${Math.round(f.size / 1024)}KB. Please use one under 512KB.`);
      return;
    }
    setNewLogoName(f.name);
    const fr = new FileReader();
    fr.onload = () => setNewLogo(String(fr.result));
    fr.readAsDataURL(f);
  }

  function clearNewLogo() {
    setNewLogo(null); setNewLogoName('');
    if (newLogoRef.current) newLogoRef.current.value = '';
  }

  async function createSchool(e) {
    e.preventDefault();
    try {
      const { data } = await api.post('/platform/schools', newSchool);
      /* The school must exist before its logo can be attached, so this is a
       * second call rather than part of the create. A failure here leaves the
       * school in place and says so, instead of losing the whole submission. */
      if (newLogo) {
        try {
          await api.put(`/schools/${data.id}/branding`, { logo: newLogo });
        } catch (err) {
          setError(`${data.name} was created, but its logo could not be saved: `
            + (err.response?.data?.error || 'upload failed') + ' — add it with Logo & colour.');
          setNewSchool(blank); clearNewLogo(); load();
          return;
        }
      }
      setNewSchool(blank); clearNewLogo();
      setOk(newLogo ? 'School created with its logo' : 'School created');
      load();
    } catch (e) { setError(e.response?.data?.error || 'Could not create school'); }
  }

  async function submitLock() {
    try {
      await api.post(`/platform/schools/${lockFor.id}/lock`, { lock_reason: lockReason });
      setLockFor(null); setLockReason(''); setOk('School locked'); load();
    } catch (e) { setError(e.response?.data?.error || 'Could not lock school'); }
  }

  function openFeatures(s) {
    setFeaturesFor(s);
    setOffDraft(s.disabled_features || []);
  }

  /* Turning a feature off takes anything that depends on it with it — SMS
   * cannot stay on once Notices is off. The server applies the same rule. */
  function toggleFeature(key, on) {
    setOffDraft((prev) => {
      const next = new Set(prev);
      if (on) {
        next.delete(key);
        const f = catalogue.find((x) => x.key === key);
        if (f?.requires) next.delete(f.requires);
      } else {
        next.add(key);
        catalogue.filter((x) => x.requires === key).forEach((x) => next.add(x.key));
      }
      return [...next];
    });
  }

  async function saveFeatures() {
    try {
      await api.put(`/platform/schools/${featuresFor.id}/features`, { disabled: offDraft });
      setOk(`Features updated for ${featuresFor.name}`);
      setFeaturesFor(null);
      load();
    } catch (e) { setError(e.response?.data?.error || 'Could not update features'); }
  }

  async function unlock(s) {
    try { await api.post(`/platform/schools/${s.id}/unlock`); setOk(`${s.name} unlocked`); load(); }
    catch (e) { setError(e.response?.data?.error || 'Could not unlock school'); }
  }

  function openEdit(s) {
    setEditFor(s);
    setEditForm({ name: s.name, code: s.code, motto: s.motto || '', crest_colour: s.crest_colour || '#C9A227' });
  }

  async function saveEdit(e) {
    e.preventDefault();
    try {
      await api.put(`/platform/schools/${editFor.id}`, editForm);
      setEditFor(null); setOk('School updated'); load();
    } catch (e) { setError(e.response?.data?.error || 'Could not update school'); }
  }

  /* Deleting cascades across every school-owned table, so show exactly what
   * would go before asking the administrator to type the code. */
  async function openDelete(s) {
    setDeleteFor(s); setImpact(null); setConfirmCode('');
    try { setImpact((await api.get(`/platform/schools/${s.id}/impact`)).data.impact); }
    catch { setImpact(null); }
  }

  async function confirmDelete() {
    try {
      const { data } = await api.delete(`/platform/schools/${deleteFor.id}`, { data: { confirm: confirmCode } });
      setDeleteFor(null);
      setOk(`${data.school.name} deleted — removed ${data.removed.students} students, ${data.removed.users} accounts, ${data.removed.marks} marks`);
      load();
    } catch (e) { setError(e.response?.data?.error || 'Could not delete school'); }
  }

  async function createAdmin(e) {
    e.preventDefault();
    try {
      await api.post(`/platform/schools/${adminFor.id}/admin`, admin);
      setAdminFor(null); setAdmin(blankAdmin); setOk('Administrator created'); load();
    } catch (e) { setError(e.response?.data?.error || 'Could not create administrator'); }
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Platform console</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Every school on the platform. Locking a school blocks sign-in for all of its staff,
        parents and learners; records are kept intact.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {ok && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setOk('')}>{ok}</Alert>}
      {busy && <LinearProgress sx={{ mb: 2 }} />}

      <Paper component="form" onSubmit={createSchool} sx={{ p: 2, mb: 3 }}>
        <Typography variant="subtitle2" gutterBottom>Add a school</Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
          <TextField size="small" label="Name" required sx={{ flex: 2 }}
            value={newSchool.name} onChange={(e) => setNewSchool({ ...newSchool, name: e.target.value })} />
          <TextField size="small" label="Code" required sx={{ width: 120 }}
            value={newSchool.code} onChange={(e) => setNewSchool({ ...newSchool, code: e.target.value })} />
          <TextField size="small" label="Motto" sx={{ flex: 2 }}
            value={newSchool.motto} onChange={(e) => setNewSchool({ ...newSchool, motto: e.target.value })} />
          <TextField size="small" label="Crest colour" sx={{ width: 140 }}
            value={newSchool.crest_colour} onChange={(e) => setNewSchool({ ...newSchool, crest_colour: e.target.value })} />
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center">
            <Box sx={{ width: 44, height: 44, borderRadius: '10px', flexShrink: 0, overflow: 'hidden',
                       border: '1px dashed', borderColor: 'divider',
                       display: 'flex', alignItems: 'center', justifyContent: 'center',
                       bgcolor: newLogo ? 'background.paper' : (newSchool.crest_colour || 'primary.main') }}>
              {newLogo
                ? <Box component="img" src={newLogo} alt=""
                    sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                : <Typography sx={{ color: '#fff', fontSize: 10, fontWeight: 700 }}>LOGO</Typography>}
            </Box>
            <Button size="small" component="label">
              {newLogo ? 'Change' : 'Logo'}
              <input ref={newLogoRef} hidden type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                onChange={(e) => pickNewLogo(e.target.files?.[0])} />
            </Button>
            {newLogo && <Button size="small" color="error" onClick={clearNewLogo}>Clear</Button>}
          </Stack>
          <Button type="submit" variant="contained" startIcon={<AddIcon />}>Create</Button>
        </Stack>
      </Paper>

      <Grid container spacing={2}>
        {schools.map((s) => (
          <Grid item xs={12} md={6} lg={4} key={s.id}>
            <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.5,
                         borderTop: '4px solid', borderTopColor: s.locked ? 'error.main' : (s.crest_colour || 'primary.main') }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                {s.has_logo ? (
                  <Box component="img" src={schoolLogoUrl(s.id, s.logo_updated_at)} alt=""
                    sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: '10px',
                          objectFit: 'contain', bgcolor: 'background.paper',
                          border: '1px solid', borderColor: 'divider', p: 0.25 }} />
                ) : (
                  <Box sx={{ width: 40, height: 40, borderRadius: '10px', flexShrink: 0,
                             bgcolor: s.crest_colour || 'primary.main', color: '#fff',
                             display: 'flex', alignItems: 'center', justifyContent: 'center',
                             overflow: 'hidden', px: 0.5, textAlign: 'center', lineHeight: 1,
                             fontWeight: 600,
                             /* codes vary in length; shrink so they stay inside the box */
                             fontSize: String(s.code || '').length > 5 ? 9
                                     : String(s.code || '').length > 3 ? 11 : 14 }}>
                    {s.code}
                  </Box>
                )}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle1" noWrap>{s.name}</Typography>
                  <Typography variant="caption" color="text.secondary"
                    sx={{ fontFamily: (t) => t.typography.mono.fontFamily }}>{s.code}</Typography>
                </Box>
                <Chip size="small" label={s.locked ? 'Locked' : 'Open'} color={s.locked ? 'error' : 'success'} />
              </Box>

              <Divider />
              <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap" justifyContent="space-around" sx={{ py: 0.5 }}>
                {[['Students', s.stats.students], ['Teachers', s.stats.teachers],
                  ['Classes', s.stats.classes], ['Marks', s.stats.marks_this_period]].map(([label, n]) => (
                  <Box key={label} sx={{ textAlign: 'center' }}>
                    <Typography variant="h6">{n}</Typography>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                  </Box>
                ))}
              </Stack>

              {s.locked && s.lock_reason && <Alert severity="error" sx={{ py: 0 }}>{s.lock_reason}</Alert>}
              {!!s.disabled_features?.length && (
                <Typography variant="caption" color="text.secondary">
                  Switched off: {s.disabled_features
                    .map((k) => catalogue.find((f) => f.key === k)?.label || k).join(', ')}
                </Typography>
              )}
              {/* What the school's own administrator hid, among what you allow. */}
              {!!s.hidden_features?.filter((k) => !s.disabled_features?.includes(k)).length && (
                <Typography variant="caption" color="text.secondary">
                  Hidden by the school: {s.hidden_features
                    .filter((k) => !s.disabled_features?.includes(k))
                    .map((k) => catalogue.find((f) => f.key === k)?.label || k).join(', ')}
                </Typography>
              )}

              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 'auto', }}>
                {s.locked
                  ? <Button size="small" color="success" startIcon={<LockOpenIcon />} onClick={() => unlock(s)}>Unlock</Button>
                  : <Button size="small" color="error" startIcon={<LockIcon />} onClick={() => { setLockFor(s); setLockReason(''); }}>Lock</Button>}
                <Button size="small" onClick={() => { setAdminFor(s); setAdmin(blankAdmin); }}>Add administrator</Button>
                <Button size="small" startIcon={<EditIcon />} onClick={() => openEdit(s)}>Edit</Button>
                <Button size="small" onClick={() => openFeatures(s)}>Features</Button>
                <Button size="small" onClick={() => setBrandFor(s)}>Logo &amp; colour</Button>
                <Button size="small" color="error" startIcon={<DeleteForeverIcon />} onClick={() => openDelete(s)}>Delete</Button>
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {!busy && !schools.length && (
        <Alert severity="info">No schools yet — create the first one above.</Alert>
      )}

      <Dialog open={!!featuresFor} onClose={() => setFeaturesFor(null)} fullWidth maxWidth="sm">
        <DialogTitle>Features for {featuresFor?.name}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            A feature switched off disappears completely for this school — menus, pages,
            dashboards and the API — as if it did not exist. The school&apos;s own administrator can
            hide more from their branding page, but can never switch on what you switch off.
            Records are not deleted; switching a feature back on restores them. Learners, classes,
            marks and report cards are always on.
          </Typography>
          <Stack divider={<Divider flexItem />}>
            {catalogue.map((f) => {
              const on = !offDraft.includes(f.key);
              const parentOff = f.requires && offDraft.includes(f.requires);
              return (
                <Box key={f.key} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1, pl: f.requires ? 3 : 0 }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{f.label}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {parentOff ? `Needs ${catalogue.find((x) => x.key === f.requires)?.label} on.` : f.description}
                    </Typography>
                  </Box>
                  <Switch checked={on} disabled={!!parentOff}
                    onChange={(e) => toggleFeature(f.key, e.target.checked)}
                    inputProps={{ 'aria-label': `${f.label} ${on ? 'on' : 'off'}` }} />
                </Box>
              );
            })}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFeaturesFor(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveFeatures}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!lockFor} onClose={() => setLockFor(null)} fullWidth maxWidth="sm">
        <DialogTitle>Lock {lockFor?.name}?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Everyone at this school will be refused sign-in until you unlock it. Records are kept.
            The reason below is shown to them.
          </Typography>
          <TextField autoFocus fullWidth required size="small" label="Reason shown at sign-in"
            value={lockReason} onChange={(e) => setLockReason(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLockFor(null)}>Cancel</Button>
          <Button color="error" variant="contained" disabled={!lockReason.trim()} onClick={submitLock}>Lock school</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!adminFor} onClose={() => setAdminFor(null)} fullWidth maxWidth="sm">
        <DialogTitle>Administrator for {adminFor?.name}</DialogTitle>
        <Box component="form" onSubmit={createAdmin}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField size="small" label="Full name" required value={admin.full_name}
                onChange={(e) => setAdmin({ ...admin, full_name: e.target.value })} />
              <TextField size="small" label="Email" type="email" required value={admin.email}
                onChange={(e) => setAdmin({ ...admin, email: e.target.value })} />
              <PasswordField size="small" label="Password" required value={admin.password}
                onChange={(e) => setAdmin({ ...admin, password: e.target.value })}
                helperText="At least 8 characters" />
              <TextField size="small" label="Position" value={admin.position}
                onChange={(e) => setAdmin({ ...admin, position: e.target.value })}
                placeholder="Head of School" />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAdminFor(null)}>Cancel</Button>
            <Button type="submit" variant="contained">Create administrator</Button>
          </DialogActions>
        </Box>
      </Dialog>
      <Dialog open={!!brandFor} onClose={() => setBrandFor(null)} fullWidth maxWidth="sm">
        <DialogTitle>Branding — {brandFor?.name}</DialogTitle>
        <DialogContent>
          {brandFor && (
            <Box sx={{ pt: 1 }}>
              <BrandingEditor school={brandFor} onSaved={() => { load(); setBrandFor(null); }} />
            </Box>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setBrandFor(null)}>Close</Button></DialogActions>
      </Dialog>

      <Dialog open={!!editFor} onClose={() => setEditFor(null)} fullWidth maxWidth="sm">
        <DialogTitle>Edit {editFor?.name}</DialogTitle>
        <Box component="form" onSubmit={saveEdit}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField size="small" label="Name" required value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              <TextField size="small" label="Code" required value={editForm.code}
                onChange={(e) => setEditForm({ ...editForm, code: e.target.value })}
                helperText="Shown on the sign-in picker and on school cards" />
              <TextField size="small" label="Motto" value={editForm.motto}
                onChange={(e) => setEditForm({ ...editForm, motto: e.target.value })} />
              <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap" alignItems="center">
                <TextField size="small" label="Crest colour" sx={{ flex: 1 }} value={editForm.crest_colour}
                  onChange={(e) => setEditForm({ ...editForm, crest_colour: e.target.value })}
                  helperText="Hex, e.g. #C9A227" />
                <input type="color" aria-label="Pick crest colour"
                  value={/^#[0-9a-fA-F]{6}$/.test(editForm.crest_colour) ? editForm.crest_colour : '#C9A227'}
                  onChange={(e) => setEditForm({ ...editForm, crest_colour: e.target.value })}
                  style={{ width: 48, height: 40, border: 'none', background: 'none', cursor: 'pointer' }} />
                <Box sx={{ width: 44, height: 44, borderRadius: '10px', flexShrink: 0,
                           bgcolor: /^#[0-9a-fA-F]{6}$/.test(editForm.crest_colour) ? editForm.crest_colour : 'primary.main',
                           color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                           fontWeight: 600 }}>
                  {editForm.code || '—'}
                </Box>
              </Stack>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditFor(null)}>Cancel</Button>
            <Button type="submit" variant="contained">Save changes</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={!!deleteFor} onClose={() => setDeleteFor(null)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ color: 'error.main' }}>Delete {deleteFor?.name}?</DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            This permanently removes the school and everything belonging to it. It cannot be undone.
          </Alert>
          {impact ? (
            <>
              <Typography variant="subtitle2" gutterBottom>This will delete:</Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 2 }}>
                {[['students', impact.students], ['staff & parent accounts', impact.users],
                  ['classes', impact.classes], ['marks', impact.marks],
                  ['attendance records', impact.attendance], ['fee records', impact.fees]]
                  .map(([label, n]) => (
                    <Chip key={label} size="small" color={n ? 'error' : 'default'}
                          label={`${n} ${label}`} variant={n ? 'filled' : 'outlined'} />
                  ))}
              </Stack>
            </>
          ) : <LinearProgress sx={{ mb: 2 }} />}
          <Typography variant="body2" sx={{ mb: 1 }}>
            Type <strong>{deleteFor?.code}</strong> to confirm.
          </Typography>
          <TextField autoFocus fullWidth size="small" value={confirmCode}
            onChange={(e) => setConfirmCode(e.target.value)} placeholder={deleteFor?.code} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteFor(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={confirmDelete}
            disabled={confirmCode.trim().toLowerCase() !== String(deleteFor?.code || '').toLowerCase()}>
            Delete permanently
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
