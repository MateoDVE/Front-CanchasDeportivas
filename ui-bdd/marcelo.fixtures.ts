import {
  test as base,
  createBdd,
} from 'playwright-bdd';

import {
  ComplejosPage,
} from './pages/complejos.page';

import {
  ComplexTestSupport,
  createScenarioState,
  type ComplexScenarioState,
} from './support/complejos';

interface MarceloFixtures {
  complejosPage: ComplejosPage;

  complexSupport: ComplexTestSupport;

  complexState: ComplexScenarioState;
}

export const test = base.extend<MarceloFixtures>({
  complejosPage: async ({ page }, use) => {
    console.log(
      '[FIXTURE] Utilizando sesión administrativa guardada...',
    );

    const complejosPage = new ComplejosPage(page);

    await complejosPage.abrirListado();

    const token = await page.evaluate(
      () => localStorage.getItem('access_token'),
    );

    if (!token) {
      throw new Error(
        'La sesión administrativa reutilizada no contiene un token.',
      );
    }

    console.log(
      '[FIXTURE] Sesión administrativa disponible.',
    );

    console.log(
      '[FIXTURE] Listado de complejos disponible.',
    );

    await use(complejosPage);
  },

  complexSupport: async (
    { page, complejosPage },
    use,
    testInfo,
  ) => {
    const support = new ComplexTestSupport(
      page,
      complejosPage,
      testInfo,
    );

    await use(support);
  },

  complexState: async ({}, use) => {
    const state = createScenarioState();

    await use(state);
  },
});

export const {
  Given,
  When,
  Then,
} = createBdd(test);
