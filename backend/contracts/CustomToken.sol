// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title CustomToken
 * @dev Расширенный ERC-20 токен с ролевой моделью доступа, механизмом приостановки
 * и возможностью сжигания токенов. Подходит для использования в сфере ЦФА.
 */
contract CustomToken is ERC20, ERC20Burnable, Pausable, AccessControl {
    
    // Определение идентификаторов ролей
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    /**
     * @dev Конструктор, инициализирующий токен с указанными именем, символом и владельцем
     * @param name Название токена
     * @param symbol Символ (тикер) токена
     * @param initialOwner Адрес, который получит начальную эмиссию и роли администратора
     */
    constructor(
        string memory name,
        string memory symbol,
        address initialOwner
    ) ERC20(name, symbol) {
        // Назначение ролей начальному владельцу
        _grantRole(DEFAULT_ADMIN_ROLE, initialOwner);
        _grantRole(MINTER_ROLE, initialOwner);
        _grantRole(PAUSER_ROLE, initialOwner);
        
        // Начальная эмиссия: 1 000 000 токенов на адрес владельца
        _mint(initialOwner, 1000000 * 10 ** decimals());
    }

    /**
     * @dev Выпуск новых токенов
     * @param to Адрес получателя
     * @param amount Количество выпускаемых токенов
     * Требования: вызывающий должен иметь роль MINTER_ROLE
     */
    function mint(address to, uint256 amount) public onlyRole(MINTER_ROLE) {
        _mint(to, amount);
    }

    /**
     * @dev Приостановка всех операций с токенами
     * Требования: вызывающий должен иметь роль PAUSER_ROLE
     */
    function pause() public onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /**
     * @dev Возобновление операций с токенами
     * Требования: вызывающий должен иметь роль PAUSER_ROLE
     */
    function unpause() public onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    // Переопределение функции transfer с добавлением модификатора whenNotPaused
    function transfer(address to, uint256 amount) 
        public 
        override 
        whenNotPaused 
        returns (bool) 
    {
        return super.transfer(to, amount);
    }

    // Переопределение функции transferFrom с добавлением модификатора whenNotPaused
    function transferFrom(address from, address to, uint256 amount) 
        public 
        override 
        whenNotPaused 
        returns (bool) 
    {
        return super.transferFrom(from, to, amount);
    }

    // Переопределение функции burn с добавлением модификатора whenNotPaused
    function burn(uint256 amount) 
        public 
        override 
        whenNotPaused 
    {
        super.burn(amount);
    }

    /**
     * @dev Проверка, имеет ли адрес роль MINTER_ROLE
     * @param account Проверяемый адрес
     * @return true, если адрес имеет роль минтера
     */
    function isMinter(address account) public view returns (bool) {
        return hasRole(MINTER_ROLE, account);
    }

    /**
     * @dev Проверка, имеет ли адрес роль PAUSER_ROLE
     * @param account Проверяемый адрес
     * @return true, если адрес имеет роль паузера
     */
    function isPauser(address account) public view returns (bool) {
        return hasRole(PAUSER_ROLE, account);
    }
}