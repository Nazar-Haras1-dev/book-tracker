import { useDocumentTitle } from '../shared/lib/useDocumentTitle';
import { usePreferencesStore } from '../shared/store/preferencesStore';
import { Button } from '../shared/ui/Button';
import { cardClass } from '../shared/ui/styles';

export default function SettingsPage() {
  useDocumentTitle('Налаштування');
  const theme = usePreferencesStore((s) => s.theme);
  const toggleTheme = usePreferencesStore((s) => s.toggleTheme);
  const simulate = usePreferencesStore((s) => s.simulateSaveErrors);
  const setSimulate = usePreferencesStore((s) => s.setSimulateSaveErrors);

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-3xl font-bold">Налаштування</h1>
      <section className={`${cardClass} space-y-3 p-5`}>
        <h2 className="text-lg font-semibold">Оформлення</h2>
        <p>Поточна тема: {theme === 'dark' ? 'темна' : 'світла'}</p>
        <Button variant="secondary" onClick={toggleTheme}>
          Змінити тему
        </Button>
      </section>
      <section className={`${cardClass} space-y-3 p-5`}>
        <h2 className="text-lg font-semibold">Демонстрація помилок</h2>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 size-4"
            checked={simulate}
            onChange={(e) => setSimulate(e.target.checked)}
          />
          <span>
            Імітувати помилку збереження бібліотеки (щоб перевірити rollback та повтор операції)
          </span>
        </label>
      </section>
    </div>
  );
}
