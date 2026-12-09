import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useForm, FormProvider, useFormContext, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CategoryFormSelect } from '@/app/admin/liguilla/(components)/form-fields/category-select-field/category-form-select';
import { CreatePlayoffsSchema } from '@/shared/schemas';
import { categoriesMock } from '../mocks/categories.mock';

const { mockPush } = vi.hoisted(() => ({
  mockPush: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('tournament=torneo-de-apertura-2026'),
  usePathname: () => '/admin/liguilla/crear',
  useRouter: () => ({ push: mockPush }),
}));

type FormValues = {
  tournament: string;
  category: string;
  teamsIds: string[];
  startingRound: string;
};

function TestWrapper({ children }: Readonly<{ children: ReactNode }>) {
  const form = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(CreatePlayoffsSchema) as any,
    defaultValues: {
      tournament: 'torneo-de-apertura-2026',
      category: '',
      teamsIds: ['equipo-1', 'equipo-2'],
      startingRound: 'quarterfinal',
    },
  });

  return <FormProvider {...form}>{children}</FormProvider>;
}

function FormValueDisplay() {
  const category = useWatch({ name: 'category' });
  const teamsIds = useWatch({ name: 'teamsIds' });

  return (
    <>
      <span data-testid="category-value">{category}</span>
      <span data-testid="teams-value">{teamsIds.join(',')}</span>
    </>
  );
}

function SetCategory({ value }: Readonly<{ value: string }>) {
  const { setValue } = useFormContext();
  useEffect(() => {
    setValue('category', value, { shouldValidate: true });
  }, [setValue, value]);
  return null;
}

describe('Test on <CategoryFormSelect />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (
    categories = categoriesMock,
    extra?: ReactNode,
  ) => {
    render(
      <TestWrapper>
        <CategoryFormSelect categories={categories} />
        <FormValueDisplay />
        {extra}
      </TestWrapper>,
    );

    const user = userEvent.setup();
    const combobox = screen.getByRole('combobox');
    const getOption = (name: string) => screen.findByRole('option', { name });

    return { user, combobox, getOption };
  };

  test('Should render the label and placeholder', () => {
    const { combobox } = renderComponent();

    expect(combobox).toBeInTheDocument();
    expect(screen.getByText('Categoría')).toBeInTheDocument();
    expect(screen.getByText(/seleccione categoría/i)).toBeInTheDocument();
  });

  test('Should render the category options', async () => {
    const { user, combobox, getOption } = renderComponent();

    await user.click(combobox);

    expect(await getOption(categoriesMock[0].name)).toBeInTheDocument();
    expect(await getOption(categoriesMock[1].name)).toBeInTheDocument();
  });

  test('Should set the category value, update the URL and clear the teams', async () => {
    const { user, combobox, getOption } = renderComponent();

    await user.click(combobox);
    await user.click(await getOption(categoriesMock[0].name));

    expect(screen.getByTestId('category-value')).toHaveTextContent(
      categoriesMock[0].permalink,
    );
    expect(screen.getByTestId('teams-value')).toHaveTextContent('');
    expect(mockPush).toHaveBeenCalledWith(
      `/admin/liguilla/crear?tournament=torneo-de-apertura-2026&category=${categoriesMock[0].permalink}`,
    );
  });

  test('Should display the category set in the form', async () => {
    const { combobox } = renderComponent(
      categoriesMock,
      <SetCategory value={categoriesMock[1].permalink} />,
    );

    expect(await screen.findByText(categoriesMock[1].name)).toBeInTheDocument();
    expect(combobox).toHaveTextContent(categoriesMock[1].name);
  });
});
