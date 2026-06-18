export function generarticketunico() {
    const caracteres = 'ABCDEFGHIJKLMNÑPQRSTUVWXYZ23456789'
    let partealeatoria = '';
    for (let i = 0; i < 4; i++) {
        const randomIndex = Math.floor(Math.random() * caracteres.length)
        partealeatoria += caracteres.charAt(randomIndex)
    }
    const anoActual = new Date().getFullYear();
    return `REP-${anoActual}-${partealeatoria}`;
}