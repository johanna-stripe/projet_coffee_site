import {describe, expect, test} from "@jest/globals"
import {formatPublicName, shortenName} from "../../private methods/privateMethods.js"

describe('Nom public sous un avis (RGPD)', () => {

    test("prénom + initiale du nom", () => {
        expect(formatPublicName({first_name: 'marie', last_name: 'dupont'})).toBe('Marie D.')
    })

    test.each([
        ['Marie Dupont', 'Marie D.'],
        ['Marie D.', 'Marie D.'],
        ['marie.dupont', 'Marie D.'],
        ['marie@email.com', 'Client'],
        [undefined, 'Client'],
    ])("ancien identifiant %s -> %s", (name, expected) => {
        expect(shortenName(name)).toBe(expected)
    })
})
