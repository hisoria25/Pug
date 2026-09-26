import { useState } from 'react';
import { Alert, Image, Platform, Pressable, Share, View } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import QRCode from 'react-native-qrcode-svg';
import {
  Button, Card, Chip, Field, H2, H3, Loading, P, RowItem, Screen, StatTile,
} from '../../components/ui';
import { petsQueryKey, usePets } from '../../lib/pet';
import { updatePet } from '../../lib/queries';
import { useVaccinations, useAddVaccination } from '../../lib/hooks/useVaccinations';
import { useWeights, useAddWeight } from '../../lib/hooks/useWeights';
import { useDocuments } from '../../lib/hooks/useDocuments';
import { pickAndUploadPetPhoto } from '../../lib/storage';
import { dueTone, fmtDate, todayISO } from '../../lib/dates';
import { ageMonths } from '../../lib/feeding';
import { useTheme } from '../../theme';
import type { Pet } from '../../lib/types';

export default function Passport() {
  const { activePet, loading } = usePets();
  const t = useTheme();
  const queryClient = useQueryClient();
  const [showVax, setShowVax] = useState(false);
  const [showWeight, setShowWeight] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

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

  const { data: vax = [] } = useVaccinations(activePet?.id);
  const { data: weights = [] } = useWeights(activePet?.id);
  const { data: docs = [] } = useDocuments(activePet?.id);
  const addVaccination = useAddVaccination(activePet?.id);
  const addWeight = useAddWeight(activePet?.id);

  const updatePetMutation = useMutation({
    mutationFn: (patch: Partial<Pet>) => updatePet(activePet!.id, patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: petsQueryKey }),
  });

  const uploadPhotoMutation = useMutation({
    mutationFn: async () => {
      const url = await pickAndUploadPetPhoto(activePet!.id);
      if (!url) return;
      await updatePet(activePet!.id, { photo_url: url });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: petsQueryKey }),
  });

  function initEditForm() {
    if (!activePet) return;
    setEditName(activePet.name);
    setEditDob(activePet.dob ?? '');
    setEditSex(activePet.sex ?? '');
    setEditMicrochip(activePet.microchip_no ?? '');
    setEditLicence(activePet.license_no ?? '');
    setEditLicenceExp(activePet.license_expiry ?? '');
    setEditInsurance(activePet.insurance ?? '');
  }

  if (loading || !activePet) return <Loading />;
  const months = ageMonths(activePet.dob);
  const ageLabel = months == null ? 'age not set' : `${Math.floor(months / 12)} yr ${months % 12} mo`;

  function saveEdit() {
    if (!editName.trim()) return Alert.alert('Name is required.');
    updatePetMutation.mutate(
      {
        name: editName.trim(),
        dob: editDob.match(/^\d{4}-\d{2}-\d{2}$/) ? editDob : null,
        sex: editSex.trim() || null,
        microchip_no: editMicrochip.trim() || null,
        license_no: editLicence.trim() || null,
        license_expiry: editLicenceExp.match(/^\d{4}-\d{2}-\d{2}$/) ? editLicenceExp : null,
        insurance: editInsurance.trim() || null,
      },
      { onSuccess: () => setShowEdit(false) },
    );
  }

  function saveVax() {
    if (!vName.trim()) return Alert.alert('Enter the vaccine name.');
    addVaccination.mutate(
      {
        pet_id: activePet!.id, name: vName.trim(), date_given: vDate,
        next_due: vNext.match(/^\d{4}-\d{2}-\d{2}$/) ? vNext : null,
      },
      { onSuccess: () => { setVName(''); setVNext(''); setShowVax(false); } },
    );
  }

  function saveWeight() {
    const kg = parseFloat(wKg);
    if (isNaN(kg)) return Alert.alert('Enter a weight in kg.');
    addWeight.mutate(kg, { onSuccess: () => { setWKg(''); setShowWeight(false); } });
  }

  const webOrigin = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : null;
  const tagBase = process.env.EXPO_PUBLIC_WEB_BASE_URL || webOrigin || 'https://pugpassport.app';
  const tagUrl = `${tagBase}/pet/${activePet.id}`;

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
          <StatTile value={docs.length} label="documents" />
        </View>
      </Card>

      {/* Pet photo */}
      <Card>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Pressable onPress={() => uploadPhotoMutation.mutate()} style={{ opacity: uploadPhotoMutation.isPending ? 0.5 : 1 }}>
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
            title={uploadPhotoMutation.isPending ? 'Uploading…' : (activePet.photo_url ? 'Change photo' : 'Add photo')}
            onPress={() => uploadPhotoMutation.mutate()}
            disabled={uploadPhotoMutation.isPending}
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
            <Button title="Save" variant="primary" onPress={saveEdit} loading={updatePetMutation.isPending} />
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
            <Button title="Save" variant="primary" onPress={saveWeight} loading={addWeight.isPending} />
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
            <Button title="Save" variant="primary" onPress={saveVax} loading={addVaccination.isPending} />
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
            onPress={() => updatePetMutation.mutate({ qr_enabled: !activePet.qr_enabled })}
            loading={updatePetMutation.isPending}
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
