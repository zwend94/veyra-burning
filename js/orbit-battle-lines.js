// Words and places for the battles over Veyra (js/orbit-battles.js). Data only.
export const KINDS = {
  sky_convoy: { title: 'The Bread Run', base: 520, desc: 'Three grain freighters are running for Cinder Dock and raiders know it.', sight: 'Flour haulers under fire' },
  sky_line: { title: 'Break the Line', base: 900, desc: 'A Dominion picket is sitting on the lane. Two tenders keep its screen fed. Kindling finches are going in.', sight: 'Finches against a picket', joined: true },
  sky_wreck: { title: 'Dead in the Dark', base: 480, desc: 'A hauler is drifting without drive. Raiders and salvagers have both heard.', sight: 'A dead hauler calling' },
};
// Fixed places in orbit, clear of the Dominion's capital guns
export const SPOTS = {
  sky_convoy: [[1500, 250, -300], [-900, 300, -600], [600, 450, 600]],
  sky_line: [[-1500, 600, -4200], [600, 900, -3000], [-2000, 500, -800]],
  sky_wreck: [[2200, 200, -200], [-1800, 400, -300], [700, 600, 1100], [-2400, 300, -1000]],
};
export const HAULERS = [['Patient Mule', 'Captain Brisk'], ['Second Helping', 'Captain Ojo'], ['Aunt Sabine', 'Captain Corr']];
export const WRECK = ['Slow Harvest', 'Captain Ilse Marrow'];
// [speaker, line]; 'cap' is the captain, 'dock' is Cinder Dock control. A pair under `free` replaces it before the hero joins.
export const RADIO = {
  sight_sky_convoy: ['Cinder Dock', 'Three flour haulers on the lane, and company closing. Anyone with guns?'],
  sight_sky_line: ['Deke', 'Picket on the lane. We are going in with what we have. What we have could use you.'],
  sight_sky_wreck: ['Captain Marrow', 'Drive is gone. Coffee is nearly gone. Somebody please arrive before the other somebodies.'],
  convoy_ask: ['cap', 'You are our whole navy. Do we hug your wing, or put everything into the engines?'],
  convoy_close: ['cap', 'Tight it is. Slow bread is still bread.'],
  convoy_run: ['cap', 'Running. If something is waiting ahead, you find it first.'],
  wave1: ['cap', 'Raiders off the beam. They look hungry.'],
  wave2: ['cap', 'More of them, new bearing. Who told them it was baking day?'],
  wave2_ahead: ['cap', 'They are in front of us. That is the price of hurrying.'],
  loss: ['cap', 'We lost a hauler. Keep flying. Count later.'],
  low: ['cap', 'Your hull is venting. Do not die for flour.'],
  away: ['cap', 'Where are you going? The fight is back here.'],
  convoy_win: ['cap', 'Dock lights ahead. I am going to sit down somewhere that does not move.'],
  convoy_thin: ['cap', 'One of us got in. The dock will eat. Not well.'],
  convoy_lost: ['dock', 'No haulers on the board. I will tell the bakers.'],
  line_go: ['Deke', 'Her screen drinks from those two tenders. Cut the straws first.'],
  line_screen: ['Deke', 'Screen is starving. Now she is only a ship.'],
  line_offer: ['Picket captain', 'This is the picket. We have wounded and no screen. We will strike our lights if you will let us.'],
  line_spared: ['Varro', 'Prisoners. Feed them what we eat. They will think it is a punishment.'],
  line_finished: ['Deke', 'Gone. Plenty of plate to pick up. Not much to say.'],
  line_low: ['Deke', 'You are trailing bits. Some of them looked important.'],
  line_lost: ['Varro', 'Pull them out. The picket keeps the lane today.'],
  wreck_go: ['cap', 'Stay close and the tow line will catch. Stray and it will not.'],
  wreck_salvage: ['cap', 'Salvagers. They do not wait for us to be finished.'],
  wreck_hurt: ['cap', 'That one came through the galley.'],
  wreck_low: ['cap', 'You look worse than we do. That is saying something.'],
  wreck_tow: ['cap', 'Line is fast. We live. Now, the awkward part: the cargo.'],
  wreck_crew: ['cap', 'You could have had it. I will remember that you did not.'],
  wreck_kindling: ['cap', 'For the Kindling, then. Tell them it was not free to me.'],
  wreck_self: ['cap', 'Right. Well. You did keep us breathing.'],
  wreck_lost: ['dock', 'Her beacon has stopped. Log it, and the time.'],
  held: ['Cinder Dock', 'That fight sorted itself out. Ours came home, mostly.'],
  unanswered: ['Cinder Dock', 'Nobody answered. The lane is theirs for now.'],
};
// what people in the street say about the last battle, by kind and end
export const STREET = {
  sky_convoy_won: ['All three flour haulers got in. My landlord bought bread and smiled. Frightening.', 'Somebody flew shepherd over the flour run. Loaves are down a coin.'],
  sky_convoy_thin: ['One hauler of three made it. Half loaves, full price.', 'They say two flour ships are still up there, going round.'],
  sky_convoy_lost: ['No flour came down. My neighbour is baking something. I have concerns.', 'The bread run never landed. Queue starts behind me.'],
  sky_line_spared: ['They took that picket crew alive. My cousin sold them soup. Good tippers.', 'A whole Dominion crew struck their lights and nobody shot them. Odd feeling. Nice.'],
  sky_line_finished: ['That picket came down in pieces. Scrap men have been up all night.', 'You could see the picket burn from the washing lines. The children cheered. I did not know how to stop them.'],
  sky_line_lost: ['The picket is still on the lane. Customs found my parcel.', 'Finches went at the picket and fewer came back. Do not ask the pilots.'],
  sky_wreck_crew: ['That dead hauler got towed in and the crew kept their cargo. Somebody up there is soft. Good.'],
  sky_wreck_kindling: ['The drifting hauler came in under Kindling tow. The crates went somewhere quiet.'],
  sky_wreck_self: ['Somebody towed a hauler in and sold its cargo before the crew had their boots on.'],
  sky_wreck_lost: ['That hauler stopped calling. Her crew drank at the dock. There is a tab nobody will close.'],
  unanswered: ['Ships were calling up there all night and nobody went.', 'Saw flashes over the Spire. Heard nobody answered.'],
  held: ['There was a scrap up there and our side managed without heroes.'],
};
export const HELD = ['Lanes are open. Prices know it before anyone.', 'You can hear freighters all night now. I complain, happily.'];
export const SHUT = ['Nothing gets down the lanes without paying somebody.', 'Dominion fighters sit by Cinder Dock like they own it. Lately they sort of do.'];
