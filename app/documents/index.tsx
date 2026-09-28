import { useState } from 'react';
import { Alert, Linking, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import {
  Button, Card, H2, H3, Field, Loading, P, PremiumGate, RowItem, Screen,
} from '../../components/ui';
import { usePets } from '../../lib/pet';
import { useDocuments, useAddDocument, useDeleteDocument } from '../../lib/hooks/useDocuments';
import { useSubscription } from '../../lib/subscription';
import { pickAndUploadDocument, getSignedDocUrl } from '../../lib/storage';
import { fmtDate } from '../../lib/dates';
import type { Doc } from '../../lib/types';

const DOC_KINDS = ['vaccination', 'licence', 'insurance', 'health_cert', 'import_permit', 'other'];

export default function Documents() {
  const { activePet, loading } = usePets();
  const { isPremium } = useSubscription();
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);

  // form
  const [kind, setKind] = useState('vaccination');
  const [title, setTitle] = useState('');
  const [issuedDate, setIssuedDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const { data: docs = [] } = useDocuments(activePet?.id);
  const addDocument = useAddDocument(activePet?.id);
  const deleteDocument = useDeleteDocument(activePet?.id);

  const addFlow = useMutation({
    mutationFn: async () => {
      const result = await pickAndUploadDocument(activePet!.id, kind);
      if (!result) return null;
      await addDocument.mutateAsync({
        pet_id: activePet!.id,
        kind,
        title: title.trim() || kind,
        file_url: result.storagePath,
        issued_date: issuedDate.match(/^\d{4}-\d{2}-\d{2}$/) ? issuedDate : null,
        expiry_date: expiryDate.match(/^\d{4}-\d{2}-\d{2}$/) ? expiryDate : null,
      });
      return result;
    },
    onSuccess: (result) => {
      if (!result) return;
      setTitle(''); setIssuedDate(''); setExpiryDate('');
      setShowAdd(false);
    },
  });

  const viewDoc = useMutation({
    mutationFn: async (doc: Doc) => {
      if (!doc.file_url) throw new Error('No file attached.');
      return getSignedDocUrl(doc.file_url);
    },
    onSuccess: (url) => Linking.openURL(url),
  });

  if (loading || !activePet) return <Loading />;

  function handleDelete(doc: Doc) {
    Alert.alert('Delete this document?', doc.title ?? doc.kind, [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteDocument.mutate(doc.id) },
    ]);
  }

  return (
    <Screen>
      <H2>Documents</H2>
      <P dim>Store vaccination booklet scans, health certificates, import permits, insurance policies and licences — all in one place.</P>

      <PremiumGate feature="Document scans" isPremium={isPremium} onUpgrade={() => router.push('/(tabs)/more')}>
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
              <Button title="Choose photo & upload" variant="primary" onPress={() => addFlow.mutate()} loading={addFlow.isPending} />
            </View>
          )}

          {docs.map((d) => (
            <RowItem
              key={d.id}
              title={d.title ?? d.kind}
              subtitle={`${d.kind.replace('_', ' ')}${d.issued_date ? ` · ${fmtDate(d.issued_date)}` : ''}${d.expiry_date ? ` — exp ${fmtDate(d.expiry_date)}` : ''}`}
              right={
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Button title="View" onPress={() => viewDoc.mutate(d)} loading={viewDoc.isPending && viewDoc.variables?.id === d.id} />
                  <Button title="✕" variant="ghost" onPress={() => handleDelete(d)} />
                </View>
              }
            />
          ))}
          {docs.length === 0 && !showAdd && (
            <P dim>No documents yet. Photograph each page of the paper booklet, licence and insurance card.</P>
          )}
        </Card>
      </PremiumGate>
    </Screen>
  );
}
