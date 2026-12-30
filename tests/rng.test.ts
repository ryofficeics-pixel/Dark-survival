import {test,expect} from 'vitest'
import {next} from '../src/core/rng'
test('deterministik',()=>{expect(next(1)).toEqual(next(1));expect(next(1)[0]).not.toBe(next(2)[0])})
test('rentang [0,1)',()=>{let s=7;for(let i=0;i<1000;i++){const [v,n]=next(s);s=n;expect(v>=0&&v<1).toBe(true)}})
