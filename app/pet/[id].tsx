import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Card, Disclaimer, H2, Loading, P, Screen } from '../../components/ui';
import { supabase } from '../../lib/supabase';

interface TagData {
  name: string;
  owner_phone: string | null;
}

/**
 * Public, unauthenticated "lost pet" tag page — what opens when someone
 * scans the QR code on a pug's collar tag. Deliberately shows nothing
 * beyond the pet's name and a way to call the owner: no health records,
 * no photos, no other pet or profile fields. Backed by the SECURITY
 * DEFINER get_pet_tag() function so this works with zero session and
 * without any public RLS policy on pets/profiles.
 */
export default function PetTag() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [data, setData] = useState<TagData | null | undefined>(undefined);

  useEffect(() => {
    if (!id) return;
    supabase
      .rpc('get_pet_tag', { p_pet_id: id })
      .maybeSingle()
      .then(({ data: row }) => setData((row as TagData) ?? null));
  }, [id]);

  if (data === undefined) return <Loading />;

  return (
    <Screen>
      <View style={{ alignItems: 'center', marginTop: 40, gap: 6 }}>
        <P dim>🐾 Pug Passport</P>
      </View>

      {data ? (
        <Card>
          <View style={{ alignItems: 'center', gap: 14 }}>
            <H2>{data.name}</H2>
            <P dim>If you've found this pug, please reach the owner:</P>
            {data.owner_phone ? (
              <Button
                title={`Call ${data.owner_phone}`}
                variant="primary"
                onPress={() => Linking.openURL(`tel:${data.owner_phone}`)}
              />
            ) : (
              <P dim>No phone number on file for this owner yet.</P>
            )}
          </View>
        </Card>
      ) : (
        <Card>
          <P dim>This tag isn't active. It may have been turned off, or the link is incorrect.</P>
        </Card>
      )}

      <Disclaimer text="This page shows only what the owner chose to share for lost-pet contact. No health records or other details are visible here." />
    </Screen>
  );
}
