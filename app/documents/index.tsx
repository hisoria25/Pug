import { useCallback, useState } from 'react';
import { Alert, Linking, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  Button, Card, H2, H3, Field, Loading, P, RowItem, Screen,
} from '../../components/ui';
import { usePets } from '../../lib/pet';
import { addDocument, deleteDocument, listDocuments } from '../../lib/queries';
import { pickAndUploadDocument, getSignedDocUrl } from '../../lib/storage';
import { fmtDate, todayISO } from '../../lib/dates';
import type { Doc } from '../../lib/database.types';

const DOC_KINDS = ['vaccination', 'licence', 'insurance', 'health_cert', 'import_permit', 'other'];

export default function Documents() {
  const { activePet, loading } = usePets();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [busy, setBusy] = useState(false);

  // form
  const [kind, setKind] = useState('vaccination');
  const [title, setTitle] = useState('');
  const [issuedDate, setIssuedDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const load = useCallback(async () => {
    if (!activePet) return;
    setDocs(await listDocuments(activePet.id));
  }, [activePet]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (loading || !activePet) return <Loading />;

  async function handleAdd() {
    if (!activePet) return;
    setBusy(true);
    try {
      const result = await pickAndUploadDocument(activePet.id, kind);
      if (!result) { setBusy(false); return; }

      await addDocument({
        pet_id: activePet.id,
        kind,
        title: title.trim() || kind,
        file_url: result.storagePath,
        issued_date: issuedDate.match(/^\d{4}-\d{2}-\d{2}$/) ? issuedDate : null,
        expiry_date: expiryDate.match(/^\d{4}-\d{2}-\d{2}$/) ? expiryDate : null,
      });
      setTitle(''); setIssuedDate(''); setExpiryDate('');
      setShowAdd(false);
      load();
    } catch (e: any) {
      Alert.alert('Upload failed', e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleView(doc: Doc) {
    if (!doc.file_url) return Alert.alert('No file attached.');
    try {
      const url = await getSignedDocUrl(doc.file_url);
      Linking.openURL(url);
    } catch (e: any) {
      Alert.alert('Could not open', e.message ?? String(e));
    }
  }

  async function handleDelete(doc: Doc) {
    Alert.alert('Delete this document?', doc.title ?? doc.kind, [
      { text: 'Cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteDocument(doc.id);
            load();
          } catch (e: any) {
            Alert.alert('Error', e.message ?? String(e));
          }
        },
      },
    ]);
  }

  return (
    <Screen>
      <H2>Documents</H2>
      <P dim>Store vaccination booklet scans, health certificates, import permits, insurance policies and licences — all in one place.</P>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H3>Vault</H3>
          <Button title={showAdd ? 'Cancel' : '+ Add'} onPress={() => setShowAdd(!showAdd)} />
        </View>

        {showAdd && (
          <View style={{ marginTop: 10 }}>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              {DOC_KINDS.map((k) => (
                <Button
                  key={k}
                  title={k.replace('_', ' ')}
                  variant={k === kind ? 'primary' : 'default'}
                  onPress={() => setKind(k)}
                />
              ))}
            </View>
            <Field label="Title (optional)" value={title} onChangeText={setTitle} placeholder="e.g. Rabies certificate" />
            <Field label="Issued date (YYYY-MM-DD)" value={issuedDate} onChangeText={setIssuedDate} autoCapitalize="none" />
            <Field label="Expiry date (YYYY-MM-DD)" value={expiryDate} onChangeText={setExpiryDate} autoCapitalize="none" />
            <Button title="Choose photo & upload" variant="primary" onPress={handleAdd} loading={busy} />
          </View>
        )}

        {docs.map((d) => (
          <RowItem
            key={d.id}
            title={d.title ?? d.kind}
            subtitle={`${d.kind.replace('_', ' ')}${d.issued_date ? ` · ${fmtDate(d.issued_date)}` : ''}${d.expiry_date ? ` — exp ${fmtDate(d.expiry_date)}` : ''}`}
            right={
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Button title="View" onPress={() => handleView(d)} />
                <Button title="✕" variant="ghost" onPress={() => handleDelete(d)} />
              </View>
            }
          />
        ))}
        {docs.length === 0 && !showAdd && (
          <P dim>No documents yet. Photograph each page of the paper booklet, licence and insurance card.</P>
        )}
      </Card>
    </Screen>
  );
}
