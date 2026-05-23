const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CustomToken", function () {
  let CustomToken, customToken, owner, addr1, addr2;
  let minterRole, pauserRole;

  const NAME = "Custom Token";
  const SYMBOL = "CTK";
  const INITIAL_SUPPLY = 1000000;

  before(async function () {
    minterRole = ethers.id("MINTER_ROLE");
    pauserRole = ethers.id("PAUSER_ROLE");
  });

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    CustomToken = await ethers.getContractFactory("CustomToken");
    customToken = await CustomToken.deploy(NAME, SYMBOL, owner.address);
    await customToken.waitForDeployment();
  });

  describe("Развертывание", function () {
    it("Должен установить правильное имя и символ токена", async function () {
      expect(await customToken.name()).to.equal(NAME);
      expect(await customToken.symbol()).to.equal(SYMBOL);
    });

    it("Должен назначить начальную эмиссию владельцу", async function () {
      const ownerBalance = await customToken.balanceOf(owner.address);
      const decimals = await customToken.decimals();
      const expectedSupply = BigInt(INITIAL_SUPPLY) * (10n ** BigInt(decimals));
      expect(ownerBalance).to.equal(expectedSupply);
    });

    it("Должен назначить роли владельцу (MINTER_ROLE и PAUSER_ROLE)", async function () {
      expect(await customToken.hasRole(minterRole, owner.address)).to.be.true;
      expect(await customToken.hasRole(pauserRole, owner.address)).to.be.true;
    });
  });

  describe("Перевод токенов", function () {
    it("Должен переводить токены между адресами", async function () {
      const decimals = await customToken.decimals();
      const amount = 1000n * 10n ** BigInt(decimals);
      await customToken.transfer(addr1.address, amount);
      expect(await customToken.balanceOf(addr1.address)).to.equal(amount);
    });

    it("Должен отклонить перевод при недостаточном балансе", async function () {
      const decimals = await customToken.decimals();
      const hugeAmount = 10000000000n * 10n ** BigInt(decimals);
      await expect(
        customToken.connect(addr1).transfer(addr2.address, hugeAmount)
      ).to.be.reverted;
    });
  });

  describe("Функция mint (выпуск токенов)", function () {
    it("Должен позволить минтеру выпускать новые токены", async function () {
      const decimals = await customToken.decimals();
      const mintAmount = 5000n * 10n ** BigInt(decimals);
      await customToken.mint(addr1.address, mintAmount);
      expect(await customToken.balanceOf(addr1.address)).to.equal(mintAmount);
    });

    it("Должен отклонить mint от не-минтера", async function () {
      await expect(
        customToken.connect(addr1).mint(addr2.address, 100)
      ).to.be.reverted;
    });
  });

  describe("Функция burn (сжигание токенов)", function () {
    it("Должен позволить владельцу сжигать свои токены", async function () {
      const decimals = await customToken.decimals();
      const initialBalance = await customToken.balanceOf(owner.address);
      const burnAmount = 1000n * 10n ** BigInt(decimals);
      await customToken.burn(burnAmount);
      const finalBalance = await customToken.balanceOf(owner.address);
      expect(finalBalance).to.equal(initialBalance - burnAmount);
    });

    it("Должен отклонить сжигание большего количества, чем есть на балансе", async function () {
      const balance = await customToken.balanceOf(addr1.address);
      await expect(customToken.connect(addr1).burn(balance + 1n)).to.be.reverted;
    });
  });

  describe("Функции pause/unpause", function () {
    it("Должен позволить паузеру приостановить контракт", async function () {
      await customToken.pause();
      expect(await customToken.paused()).to.be.true;
    });

    it("Должен отклонить перевод при приостановленном контракте", async function () {
      const decimals = await customToken.decimals();
      const amount = 100n * 10n ** BigInt(decimals);
      await customToken.pause();
      await expect(customToken.transfer(addr1.address, amount)).to.be.reverted;
    });

    it("Должен позволить возобновить операции", async function () {
      const decimals = await customToken.decimals();
      const amount = 100n * 10n ** BigInt(decimals);
      await customToken.pause();
      await customToken.unpause();
      await customToken.transfer(addr1.address, amount);
      expect(await customToken.balanceOf(addr1.address)).to.equal(amount);
    });
  });
});