import { useCallback, useState } from 'react';
import { Alert, Image, Platform, Pressable, Share, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import {
  Button, Card, Chip, Field, H2, H3, Loading, P, RowItem, Screen, StatTile,
} from '../../components/ui';
import { usePets } from '../../lib/pet';
import {
  addVaccination, addWeight, listDocuments, listVaccinations, listWeights, updatePet,
} from '../../lib/queries';
import { pickAndUploadPetPhoto } from '../../lib/storage';
import { dueTone, fmtDate, todayISO } from '../../lib/dates';
import { ageMonths } from '../../lib/feeding';
import { useTheme } from '../../theme';
import type { Vaccination, Weight } from '../../lib/types';

export default function Passport() {
  const { activePet, loading, refresh } = usePets();
  const t = useTheme();
  const [vax, setVax] = useState<Vaccination[]>([]);
  const [weights, setWeights] = useState<Weight[]>([]);
  const [docsCount, setDocsCount] = useState(0);
  const [togglingTag, setTogglingTag] = useState(false);
  const [showVax, setShowVax] = useState(false);
  const [showWeight, setShowWeight] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [uploading, setUploading] = useState(false);

  // vaccination form
  const [vName, setVName] = useState('');
  const [vDate, setVDate] = useState(todayISO());
  const [vNext, setVNext] = useState('');
  // weight form
  const [wKg, setWKg] = useState('');
  // edit form
  const [editName, setEditName] = useState('');
  const [editDob, setEditDob] = useState('');
  const [editSex, setEditSex] = useState('');
  const [editMicrochip, setEditMicrochip] = useState('');
  const [editLicence, setEditLicence] = useState('');
  const [editLicenceExp, setEditLicenceExp] = useState('');
  const [editInsurance, setEditInsurance] = useState('');

  const load = useCallback(async () => {
    if (!activePet) return;
    setVax(await listVaccinations(activePet.id));
    setWeights(await listWeights(activePet.id));
    setDocsCount((await listDocuments(activePet.id)).length);
  }, [activePet]);

  // Populate edit form when pet changes
  const initEditForm = useCallback(() => {
    if (!activePet) return;
    setEditName(activePet.name);
    setEditDob(activePet.dob ?? '');
    setEditSex(activePet.sex ?? '');
    setEditMicrochip(activePet.microchip_no ?? '');
    setEditLicence(activePet.license_no ?? '');
    setEditLicenceExp(activePet.license_expiry ?? '');
    setEditInsurance(activePet.insurance ?? '');
  }, [activePet]);

  useFocusEffect(useCallback(() => { load(); initEditForm(); }, [load, initEditForm]));

  if (loading || !activePet) return <Loading />;
  const months = ageMonths(activePet.dob);
  const ageLabel = months == null ? 'age not set' : `${Math.floor(months / 12)} yr ${months % 12} mo`;

  async function handlePhotoUpload() {
    if (!activePet) return;
    setUploading(true);
    try {
      const url = await pickAndUploadPetPhoto(activePet.id);
      if (url) {
        await updatePet(activePet.id, { photo_url: url });
        await refresh();
      }
    } catch (e: any) {
      Alert.alert('Upload failed', e.message ?? String(e));
    } finally {
      setUploading(false);
    }
  }

  async function saveEdit() {
    if (!activePet) return;
    if (!editName.trim()) return Alert.alert('Name is required.');
    try {
      await updatePet(activePet.id, {
        name: editName.trim(),
        dob: editDob.match(/^\d{4}-\d{2}-\d{2}$/) ? editDob : null,
        sex: editSex.trim() || null,
        microchip_no: editMicrochip.trim() || null,
        license_no: editLicence.trim() || null,
        license_expiry: editLicenceExp.match(/^\d{4}-\d{2}-\d{2}$/) ? editLicenceExp : null,
        insurance: editInsurance.trim() || null,
      });
      setShowEdit(false);
      await refresh();
    } catch (e: any) {
      Alert.alert('Save failed', e.message ?? String(e));
    }
  }

  async function saveVax() {
    if (!vName.trim() || !activePet) return Alert.alert('Enter the vaccine name.');
    await addVaccination({
      pet_id: activePet.id, name: vName.trim(), date_given: vDate,
      next_due: vNext.match(/^\d{4}-\d{2}-\d{2}$/) ? vNext : null,
    });
    setVName(''); setVNext(''); setShowVax(false);
    load();
  }
  async function saveWeight() {
    const kg = parseFloat(wKg);
    if (isNaN(kg) || !activePet) return Alert.alert('Enter a weight in kg.');
    await addWeight(activePet.id, kg, todayISO());
    setWKg(''); setShowWeight(false);
    load();
  }

  const webOrigin = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : null;
  const tagBase = process.env.EXPO_PUBLIC_WEB_BASE_URL || webOrigin || 'https://pugpassport.app';
  const tagUrl = activePet ? `${tagBase}/pet/${activePet.id}` : '';

  async function toggleTag() {
    if (!activePet) return;
    setTogglingTag(true);
    try {
      await updatePet(activePet.id, { qr_enabled: !activePet.qr_enabled });
      await refresh();
    } catch (e: any) {
      Alert.alert('Could not update', e.message ?? String(e));
    } finally {
      setTogglingTag(false);
    }
  }

  async function shareTag() {
    try {
      await Share.share({ message: `${activePet!.name}'s Pug Passport tag: ${tagUrl}` });
    } catch {}
  }

  return (
    <Screen>
      <H2>{activePet.name}</H2>

      <Card>
        <View style={{ flexDirection: 'row' }}>
          <StatTile value={vax.length} label="vaccinations" />
          <StatTile value={weights[0] ? weights[0].kg : '—'} label="weight, kg" />
          <StatTile value={docsCount} label="documents" />
        </View>
      </Card>

      {/* Pet photo */}
      <Card>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Pressable onPress={handlePhotoUpload} style={{ opacity: uploading ? 0.5 : 1 }}>
            {activePet.photo_url ? (
              <Image
                source={{ uri: activePet.photo_url }}
                style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: t.line }}
              />
            ) : (
              <View style={{
                width: 100, height: 100, borderRadius: 50, backgroundColor: t.surface2,
                borderWidth: 2, borderColor: t.line, alignItems: 'center', justifyContent: 'center',
              }}>
                <P dim>📷</P>
              </View>
            )}
          </Pressable>
          <Button
            title={uploading ? 'Uploading…' : (activePet.photo_url ? 'Change photo' : 'Add photo')}
            onPress={handlePhotoUpload}
            disabled={uploading}
          />
        </View>
      </Card>

      {/* Profile */}
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H3>Profile</H3>
          <Button title={showEdit ? 'Cancel' : 'Edit'} onPress={() => { setShowEdit(!showEdit); if (!showEdit) initEditForm(); }} />
        </View>

        {showEdit ? (
          <View style={{ marginTop: 8 }}>
            <Field label="Name" value={editName} onChangeText={setEditName} />
            <Field label="Date of birth (YYYY-MM-DD)" value={editDob} onChangeText={setEditDob} autoCapitalize="none" />
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
              {['male', 'female'].map((s) => (
                <Button
                  key={s}
                  title={s}
                  variant={editSex === s ? 'primary' : 'default'}
                  onPress={() => setEditSex(s)}
                />
              ))}
            </View>
            <Field label="Microchip no." value={editMicrochip} onChangeText={setEditMicrochip} />
            <Field label="Licence no." value={editLicence} onChangeText={setEditLicence} />
            <Field label="Licence expiry (YYYY-MM-DD)" value={editLicenceExp} onChangeText={setEditLicenceExp} autoCapitalize="none" />
            <Field label="Insurance" value={editInsurance} onChangeText={setEditInsurance} />
            <Button title="Save" variant="primary" onPress={saveEdit} />
          </View>
        ) : (
          <>
            <P dim>Pug · {ageLabel}{activePet.sex ? ` · ${activePet.sex}` : ''}{activePet.neutered ? ' · neutered' : ''}</P>
            <View style={{ marginTop: 10, gap: 3 }}>
              <P dim>Microchip: {activePet.microchip_no || '—'}</P>
              <P dim>Licence: {activePet.license_no || '—'} (exp {fmtDate(activePet.license_expiry)})</P>
              <P dim>Insurance: {activePet.insurance || '—'}</P>
            </View>
          </>
        )}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H3>Weight</H3>
          <Button title={showWeight ? 'Cancel' : 'Log'} onPress={() => setShowWeight(!showWeight)} />
        </View>
        {showWeight && (
          <View style={{ marginTop: 8 }}>
            <Field label="Weight (kg)" value={wKg} onChangeText={setWKg} keyboardType="decimal-pad" placeholder="8.2" />
            <Button title="Save" variant="primary" onPress={saveWeight} />
          </View>
        )}
        {weights.slice(0, 4).map((w) => (
          <RowItem key={w.id} title={`${w.kg} kg`} subtitle={fmtDate(w.date)} />
        ))}
        {weights.length === 0 && <P dim>Weigh your pug monthly and log it here.</P>}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H3>Vaccination passport</H3>
          <Button title={showVax ? 'Cancel' : 'Add'} onPress={() => setShowVax(!showVax)} />
        </View>
        {showVax && (
          <View style={{ marginTop: 8 }}>
            <Field label="Vaccine" value={vName} onChangeText={setVName} placeholder="DHPP, Rabies…" />
            <Field label="Date given (YYYY-MM-DD)" value={vDate} onChangeText={setVDate} autoCapitalize="none" />
            <Field label="Next due (YYYY-MM-DD, optional)" value={vNext} onChangeText={setVNext} autoCapitalize="none" />
            <Button title="Save" variant="primary" onPress={saveVax} />
          </View>
        )}
        {vax.map((v) => {
          const d = v.next_due ? dueTone(v.next_due) : null;
          return (
            <RowItem
              key={v.id}
              title={v.name}
              subtitle={`Given ${fmtDate(v.date_given)}${v.vet_name ? ` · ${v.vet_name}` : ''}`}
              right={d ? <Chip label={d.label} tone={d.tone} /> : undefined}
            />
          );
        })}
        {vax.length === 0 && !showVax && (
          <P dim>Photograph each page of the paper booklet, then add the core vaccines (DHPP) and rabies with their dates.</P>
        )}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H3>Lost-pet QR tag</H3>
          <Button
            title={activePet.qr_enabled ? 'Turn off' : 'Turn on'}
            onPress={toggleTag}
            loading={togglingTag}
          />
        </View>
        <P dim>
          When on, anyone who scans this tag sees only {activePet.name}&rsquo;s name and your phone
          number, with a one-tap call button — nothing else about {activePet.name} or you.
        </P>
        {activePet.qr_enabled && (
          <View style={{ alignItems: 'center', gap: 10, marginTop: 12 }}>
            <View style={{ backgroundColor: '#FFFFFF', padding: 12, borderRadius: 12 }}>
              <QRCode value={tagUrl} size={160} />
            </View>
            <P dim>{tagUrl}</P>
            <Button title="Share tag link" variant="primary" onPress={shareTag} />
          </View>
        )}
      </Card>
    </Screen>
  );
}
