import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { Builder, By, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';

const PORT = 3458;
const BASE_URL = `http://127.0.0.1:${PORT}`;

async function waitForServer(url, retries = 40) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(`${url}/api/ping`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Next.js server failed to start for Selenium GUI test');
}

async function runGuiTest() {
  const server = spawn('npx', ['next', 'start', '-p', String(PORT), '-H', '127.0.0.1'], {
    cwd: process.cwd(),
    stdio: 'pipe',
  });

  const options = new chrome.Options();
  options.addArguments('--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--window-size=1280,820');

  let driver;
  try {
    await waitForServer(BASE_URL);
    driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();

    // 1. Login Page -> Admin Login
    await driver.get(`${BASE_URL}/login`);
    const emailInput = await driver.wait(until.elementLocated(By.id('email')), 10000);
    await emailInput.clear();
    await emailInput.sendKeys('admin@hospital.com');
    await driver.findElement(By.id('password')).sendKeys('123456');
    await driver.findElement(By.css('button[type="submit"]')).click();

    await driver.wait(until.urlContains('/dashboard'), 10000);
    const dashHeading = await driver.wait(until.elementLocated(By.css('h1')), 10000);
    assert.equal(await dashHeading.getText(), 'Admin Dashboard');
    console.log('✓ GUI Test 1: Admin login redirected to Dashboard');

    // 2. Patient Management -> Add & Verify Patient
    await driver.findElement(By.linkText('Patients')).click();
    await driver.wait(until.urlContains('/patients'), 10000);
    const addBtn = await driver.wait(until.elementLocated(By.xpath("//button[contains(., 'Add Patient')]")), 10000);
    await addBtn.click();

    const nameInput = await driver.wait(
      until.elementLocated(By.xpath("//label[contains(., 'Full Name')]/following-sibling::input")),
      10000
    );
    await nameInput.sendKeys('Selenium Test Patient');
    await driver.findElement(By.xpath("//label[contains(., 'Age')]/following-sibling::input")).sendKeys('29');
    await driver.findElement(By.xpath("//label[contains(., 'Phone')]/following-sibling::input")).sendKeys('01799887766');
    await driver.findElement(By.xpath("//button[contains(., 'Save Patient')]")).click();

    await driver.wait(until.elementLocated(By.xpath("//td[contains(., 'Selenium Test Patient')]")), 10000);
    console.log('✓ GUI Test 2: Added and verified patient in UI table');

    // 3. Doctors, Appointments & Billing navigation
    await driver.findElement(By.linkText('Doctors')).click();
    await driver.wait(until.urlContains('/doctors'), 10000);
    const docHeading = await driver.wait(
      until.elementLocated(By.xpath("//h1[contains(., 'Doctor Management')]")),
      10000
    );
    assert.equal(await docHeading.getText(), 'Doctor Management');

    await driver.findElement(By.linkText('Appointments')).click();
    await driver.wait(until.urlContains('/appointments'), 10000);
    const apptHeading = await driver.wait(
      until.elementLocated(By.xpath("//h1[contains(., 'Appointment Management')]")),
      10000
    );
    assert.equal(await apptHeading.getText(), 'Appointment Management');

    await driver.findElement(By.linkText('Billing')).click();
    await driver.wait(until.urlContains('/billing'), 10000);
    const billHeading = await driver.wait(
      until.elementLocated(By.xpath("//h1[contains(., 'Billing Management')]")),
      10000
    );
    assert.equal(await billHeading.getText(), 'Billing Management');
    console.log('✓ GUI Test 3: Doctors, Appointments, and Billing views loaded cleanly');

    // 4. Logout
    await driver.findElement(By.xpath("//button[contains(., 'Logout')]")).click();
    await driver.wait(until.urlContains('/login'), 10000);
    console.log('✓ GUI Test 4: Logout redirected back to Login screen');
    console.log('ALL SELENIUM GUI TESTS PASSED!');
  } finally {
    if (driver) await driver.quit();
    server.kill('SIGTERM');
  }
}

runGuiTest().catch((err) => {
  console.error('Selenium GUI test failed:', err);
  process.exit(1);
});
