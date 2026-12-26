

type GenerationType = 'presentation' | 'essay' | 'table'

export function generate(type: GenerationType, content: string){
    switch(type){
        case 'presentation':
            return 0
        case 'essay':
            return 0
        case 'table':
            return 0
    }
}