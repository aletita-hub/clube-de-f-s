import { expect, test } from '@playwright/test';

test('shows the contact card at the app root', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Aléxia Souza')).toBeVisible();
  await expect(page.getByRole('link', { name: '@aletita.jpg' })).toHaveAttribute(
    'href',
    'https://www.instagram.com/aletita.jpg/',
  );
});

test('registers and authenticates a local demo account', async ({ page }) => {
  await page.goto('/Register');
  await page.getByLabel('Nome').fill('Pessoa de Teste');
  await page.getByLabel('E-mail').last().fill('teste@example.com');
  await page.getByLabel('Senha (mínimo 8 caracteres)').fill('senha-demo-123');
  await page.getByLabel('Confirme sua senha').fill('senha-demo-123');
  await page.getByLabel('Telefone').fill('+55 11 99999-0000');
  await page.getByRole('button', { name: 'Criar cadastro' }).click();

  await expect(page.getByText('Cadastro concluído. Agora entre com seu e-mail e senha.')).toBeVisible();
  await page.getByLabel('E-mail').last().fill('teste@example.com');
  await page.getByLabel('Senha', { exact: true }).fill('senha-incorreta');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('E-mail ou senha incorretos. Confira os dados ou faça seu cadastro.')).toBeVisible();

  await page.getByLabel('Senha', { exact: true }).fill('senha-demo-123');
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page.getByText('Bem-vinda, Pessoa de Teste.')).toBeVisible();
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page.getByText('Bem-vinda, Pessoa de Teste.')).toHaveCount(0);
});

test('allows editing and deleting an individual registration', async ({ page }) => {
  await page.goto('/Register');
  await page.getByLabel('Nome').fill('Cadastro de Teste');
  await page.getByLabel('E-mail').fill('cadastro@example.com');
  await page.getByLabel('Senha (mínimo 8 caracteres)').fill('senha-demo-123');
  await page.getByLabel('Confirme sua senha').fill('senha-demo-123');
  await page.getByLabel('Telefone').fill('+55 11 99999-0000');
  await page.getByRole('button', { name: 'Criar cadastro' }).click();

  await page.getByRole('link', { name: 'Ver cadastros' }).click();
  await expect(page.getByText('Cadastro de Teste')).toBeVisible();
  await page.getByRole('button', { name: 'Editar' }).click();
  const editName = page.getByRole('textbox', { name: 'Nome', exact: true }).last();
  await expect(editName).toBeVisible();
  await editName.fill('Cadastro Atualizado');
  await expect(editName).toHaveValue('Cadastro Atualizado');
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('Cadastro Atualizado')).toBeVisible();

  await page.getByRole('button', { name: 'Excluir' }).click();
  await page.getByRole('button', { name: 'Apagar', exact: true }).click();
  await expect(page.getByText('Nenhum cadastro encontrado.')).toBeVisible();
});
