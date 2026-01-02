// src/game/__tests__/player.spec.ts
import { describe, it, expect } from 'vitest'
import { characters, createPlayer, initPlayers, getCharacterById } from '../data/PlayerData'
import { PlayerStatus } from '../data/MapConstants'

describe('Player System', () => {
  it('should have 4 characters available', () => {
    expect(characters.length).toBe(4)
  })

  it('should get character by id', () => {
    const sunbin = getCharacterById('sunbin')
    expect(sunbin).toBeDefined()
    expect(sunbin?.name).toBe('孙膑')
  })

  it('should return undefined for invalid character id', () => {
    const invalid = getCharacterById('invalid')
    expect(invalid).toBeUndefined()
  })

  it('should create player with correct default values', () => {
    const character = characters[0]
    const player = createPlayer(1, character)

    expect(player.id).toBe(1)
    expect(player.name).toBe(character.name)
    expect(player.characterId).toBe(character.id)
    expect(player.money).toBe(2000)
    expect(player.deposit).toBe(0)
    expect(player.positionIndex).toBe(0)
    expect(player.direction).toBe(1)
    expect(player.status).toBe(PlayerStatus.NORMAL)
    expect(player.statusTurns).toBe(0)
    expect(player.isBankrupt).toBe(false)
    expect(player.isAI).toBe(false)
  })

  it('should create AI player correctly', () => {
    const character = characters[0]
    const player = createPlayer(1, character, true)

    expect(player.isAI).toBe(true)
  })

  it('should init players with correct count', () => {
    const players = initPlayers(2, 0, ['sunbin', 'pangjuan'])

    expect(players.length).toBe(2)
    expect(players[0].name).toBe('孙膑')
    expect(players[1].name).toBe('庞涓')
  })

  it('should apply sunbin bonus (extra cards)', () => {
    const players = initPlayers(1, 0, ['sunbin'])
    const sunbin = players[0]

    expect(sunbin.cards).toContain('move_run')
    expect(sunbin.cards).toContain('defense_immunity')
  })

  it('should apply pangjuan bonus (extra money)', () => {
    const players = initPlayers(1, 0, ['pangjuan'])
    const pangjuan = players[0]

    expect(pangjuan.money).toBe(2500)
  })

  it('should apply mozhi bonus', () => {
    const players = initPlayers(1, 0, ['mozhi'])
    const mozhi = players[0]

    expect(mozhi.money).toBe(2000)
  })

  it('should apply guiguzi bonus (deity extend)', () => {
    const players = initPlayers(1, 0, ['guiguzi'])
    const guiguzi = players[0]

    expect(guiguzi.deityTurns).toBe(1)
  })

  it('should handle AI players', () => {
    const players = initPlayers(2, 1, ['sunbin', 'pangjuan'])

    expect(players[0].isAI).toBe(false)
    expect(players[1].isAI).toBe(true)
  })

  it('should have unique player ids', () => {
    const players = initPlayers(4, 0, ['sunbin', 'pangjuan', 'mozhi', 'guiguzi'])
    const ids = players.map(p => p.id)
    const uniqueIds = [...new Set(ids)]

    expect(ids.length).toBe(uniqueIds.length)
  })

  it('should have different colors for each player', () => {
    const players = initPlayers(4, 0, ['sunbin', 'pangjuan', 'mozhi', 'guiguzi'])
    const colors = players.map(p => p.color)
    const uniqueColors = [...new Set(colors)]

    expect(colors.length).toBe(uniqueColors.length)
  })

  it('should handle more players than characters', () => {
    const players = initPlayers(5, 0, ['sunbin'])

    expect(players.length).toBe(5)
    expect(players[4].name).toBe('孙膑')
  })
})
