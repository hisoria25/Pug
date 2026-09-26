import { useCallback, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Card, Chip, Disclaimer, H2, H3, Loading, P, RowItem, Screen } from '../../components/ui';
import { usePets } from '../../lib/pet';
import { getCarePlanProgress, toggleCarePlanItem } from '../../lib/queries';
import { lifeStage } from '../../lib/feeding';
import { CARE_PLAN, HEAT, TESTS, TOXIC, SAFE } from '../../constants/knowledge';
import { useTheme } from '../../theme';

type Tab = 'plan' | 'tests' | 'heat';

export default function Health() {
  const { activePet, loading } = usePets();
  const t = useTheme();
  const [tab, setTab] = useState<Tab>('plan');
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const stageKey = useMemo(() => (activePet ? lifeStage(activePet.dob) : 'adult'), [activePet]);
  const [stageView, setStageView] = useState(stageKey);

  useFocusEffect(
    useCallback(() => {
      if (activePet) getCarePlanProgress(activePet.id).then(setProgress);
      setStageView(stageKey);
    }, [activePet, stageKey]),
  );

  if (loading || !activePet) return <Loading />;

  async function toggle(key: string) {
    if (!activePet) return;
    const next = !progress[key];
    setProgress((p) => ({ ...p, [key]: next }));
    await toggleCarePlanItem(activePet.id, key, next);
  }

  const stage = CARE_PLAN.find((s) => s.key === stageView)!;

  return (
    <Screen>
      <H2>Health</H2>
      <Segmented
        value={tab}
        onChange={(v) => setTab(v as Tab)}
        options={[['plan', 'Care plan'], ['tests', 'Tests'], ['heat', 'Heat safety']]}
      />

      {tab === 'plan' && (
        <>
          <Segmented
            value={stageView}
            onChange={(v) => setStageView(v as typeof stageView)}
            options={CARE_PLAN.map((s) => [s.key, s.key === stageKey ? `${s.stage} ·` : s.stage] as [string, string])}
          />
          <Card>
            <H3>{stage.stage} · {stage.age}</H3>
            <P dim>{stage.intro}</P>
          </Card>
          <Card>
            {stage.items.map((it) => {
              const done = !!progress[it.key];
              return (
                <Pressable key={it.key} onPress={() => toggle(it.key)} style={{ paddingVertical: 12, borderTopColor: t.line, borderTopWidth: 1 }}>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View
                      style={{
                        width: 20, height: 20, borderRadius: 6, borderWidth: 2, marginTop: 1,
                        borderColor: done ? t.good : t.ink3,
                        backgroundColor: done ? t.good : 'transparent',
                        alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <P>{done ? '✓' : ''}</P>
                    </View>
                    <View style={{ flex: 1 }}>
                      <P>{it.title}</P>
                      <P dim>{it.freq}</P>
                      <P dim>{it.why}</P>
                      {it.test && <View style={{ marginTop: 6 }}><Chip label={it.test} tone="info" /></View>}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </Card>
          <P dim>Tick items once done for this year. General guidance for pugs — your vet may add or change things.</P>
        </>
      )}

      {tab === 'tests' && (
        <Card>
          <H3>The tests, by name</H3>
          {TESTS.map((x) => (
            <RowItem key={x.n} title={x.n} subtitle={x.d} />
          ))}
        </Card>
      )}

      {tab === 'heat' && (
        <>
          <Card style={{ borderColor: t.crit }}>
            <H3>Heat safety &amp; your pug</H3>
            <P dim>{HEAT.lead}</P>
          </Card>
          <Card>
            <H3>Do this</H3>
            {HEAT.dos.map((x, i) => <P key={i} dim>{`• ${x}`}</P>)}
          </Card>
          <Card style={{ backgroundColor: t.critSoft, borderColor: t.crit }}>
            <H3>Warning signs — act now</H3>
            {HEAT.warn.map((x, i) => <P key={i}>{`• ${x}`}</P>)}
          </Card>
          <Card>
            <H3>First aid on the way to the vet</H3>
            {HEAT.aid.map((x, i) => <P key={i} dim>{`${i + 1}. ${x}`}</P>)}
          </Card>
          <Card>
            <H3>Never feed</H3>
            {TOXIC.map(([a, b]) => <RowItem key={a} title={a} subtitle={b} />)}
          </Card>
          <Card>
            <H3>Safe in small amounts</H3>
            {SAFE.map(([a, b]) => <RowItem key={a} title={a} subtitle={b} />)}
          </Card>
        </>
      )}

      <Disclaimer text="Educational content reflecting general veterinary consensus for pugs. It does not diagnose or treat, and may not fit your individual dog." />
    </Screen>
  );
}

function Segmented({
  value, onChange, options,
}: {
  value: string; onChange: (v: string) => void; options: [string, string][];
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.surface2, borderColor: t.line, borderWidth: 1, borderRadius: 999, padding: 3, gap: 3 }}>
      {options.map(([k, label]) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            onPress={() => onChange(k)}
            style={{ flex: 1, paddingVertical: 7, borderRadius: 999, backgroundColor: on ? t.surface : 'transparent', alignItems: 'center' }}
          >
            <P>{label}</P>
          </Pressable>
        );
      })}
    </View>
  );
}
