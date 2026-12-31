import {test, expect} from '@playwright/test';

test.use({viewport:{width:568,height:320}, hasTouch:true, isMobile:true});
test('all four slots are selectable on a phone and survive rotation', async ({page})=>{
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  await page.goto('/index.html');
  await page.waitForFunction(()=>window.getPetPose && window._modeName === 'normal');
  await page.waitForTimeout(1500);
  await expect(page.locator('.stats-card')).toHaveCount(4);
  for(const [width,height] of [[568,320],[320,568],[667,375]]){
    await page.setViewportSize({width,height});
    await page.waitForFunction(w=>document.querySelector('#canvas').width===w,width);
    await page.waitForTimeout(700);
    const pets = await page.evaluate(()=>getPetPose().pets);
    expect(pets).toHaveLength(4);
    for(const [i,p] of pets.entries()){
      expect(p.x-p.w/2).toBeGreaterThanOrEqual(width*i/4-1);
      expect(p.x+p.w/2).toBeLessThanOrEqual(width*(i+1)/4+1);
      expect(p.y-p.h/2).toBeGreaterThan(80);
      expect(p.y+p.h/2).toBeLessThan(height-80);
      await page.touchscreen.tap(Math.round(p.x),Math.round(p.y));
      await expect.poll(()=>page.evaluate(()=>window.activePetIndex)).toBe(i);
    }
  }
  const state = await page.evaluate(()=>{
    PetStats.feed(3,true);
    return GAME_CONFIG.pets.map((_,i)=>PetStats.get(i).hunger);
  });
  expect(state[3]).toBeGreaterThan(state[0]+15);
  await page.click('#dressup-btn');
  for(let i=1;i<=4;i++){
    await page.getByRole('button',{name:'🐾 Character '+i,exact:true}).click();
    expect(await page.evaluate(()=>window.activePetIndex)).toBe(i-1);
  }
  expect(errors).toEqual([]);
});
