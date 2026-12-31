'use strict';
// Unofficial practice examples. Answer lists are intentionally curated, not exhaustive.
const BONUS = [
 ['Nether','Name a Nether biome.','Think forests, valleys, deltas or the original biome.','Nether Wastes|Crimson Forest|Warped Forest|Soul Sand Valley|Basalt Deltas'],
 ['Nether','Name a mob native to the Nether.','Think of the inhabitants of a bastion, fortress or lava lake.','Blaze|Ghast|Hoglin|Piglin|Piglin Brute|Magma Cube|Strider|Wither Skeleton|Zombified Piglin'],
 ['Nether','Name a block found naturally in a Nether fortress.','Think of the structure itself and what grows or spawns inside.','Nether Bricks|Nether Brick Fence|Nether Brick Stairs|Soul Sand|Nether Wart|Spawner|Chest'],
 ['The End','Name a biome in the End dimension.','Think of the central island and the terrain of outer islands.','The End|End Highlands|End Midlands|End Barrens|Small End Islands'],
 ['The End','Name an item found by looting or fighting in an End city or ship.','Think treasure chests, item frames and ship decorations.','Elytra|Dragon Head|Shulker Shell|Diamond|Emerald|Gold Ingot|Iron Ingot|Beetroot Seeds|Saddle|Potion of Healing'],
 ['Exploration','Name a Minecraft structure that can be located using an Eye of Ender or an explorer map.','Think of the portal room or the special maps villagers sell.','Stronghold|Ocean Monument|Woodland Mansion|Trial Chambers'],
 ['Exploration','Name a mob you can move with a lead in vanilla Java Edition.','Start with farm animals, pets or traveling companions.','Cow|Sheep|Pig|Chicken|Horse|Donkey|Mule|Llama|Wolf|Cat|Goat|Camel|Sniffer|Allay'],
 ['Exploration','Name a biome found in the Overworld underground.','Think greenery, pointed stone or the warden.','Lush Caves|Dripstone Caves|Deep Dark'],
 ['Wood','Name an Overworld wood type that has its own plank block.','Try colder, wetter or warmer biomes for different trees.','Oak|Spruce|Birch|Jungle|Acacia|Dark Oak|Mangrove|Cherry|Pale Oak|Bamboo'],
 ['Wood','Name a block crafted using wooden planks.','Think storage, workstations and building components.','Crafting Table|Chest|Barrel|Bookshelf|Chiseled Bookshelf|Loom|Smithing Table|Fletching Table|Cartography Table|Wooden Door|Wooden Trapdoor|Wooden Fence Gate|Bed'],
 ['Stone','Name a stone type with a polished variant.','Think ornamental stone, deep caves or Nether terrain.','Granite|Diorite|Andesite|Deepslate|Blackstone|Basalt|Tuff'],
 ['Stone','Name a block that falls when unsupported.','Think loose terrain, ore processing, or a heavy workstation.','Sand|Red Sand|Gravel|Suspicious Sand|Suspicious Gravel|Concrete Powder|Anvil|Chipped Anvil|Damaged Anvil|Dragon Egg'],
 ['Farming','Name a crop that can grow on farmland.','Think seeds, rooted vegetables or ancient seeds.','Wheat|Carrot|Potato|Beetroot|Pumpkin Stem|Melon Stem|Torchflower|Pitcher Crop'],
 ['Farming','Name an animal that can be bred using wheat.','Think livestock and animals that eat hay-like food.','Cow|Mooshroom|Sheep|Goat'],
 ['Food','Name a food you can get by cooking a raw fish or meat.','Think sea catches and common livestock drops.','Cooked Cod|Cooked Salmon|Steak|Cooked Porkchop|Cooked Chicken|Cooked Mutton|Cooked Rabbit'],
 ['Redstone','Name a component that outputs a redstone signal when activated or powered.','Think inputs, detectors, or devices that process signals.','Lever|Button|Pressure Plate|Tripwire Hook|Observer|Redstone Torch|Redstone Repeater|Redstone Comparator|Daylight Detector|Target|Sculk Sensor|Calibrated Sculk Sensor|Trapped Chest'],
 ['Redstone','Name a rail type.','Think speed, detection and minecart activation.','Rail|Powered Rail|Detector Rail|Activator Rail'],
 ['Enchanting','Name an enchantment for a fishing rod.','Think durability, repairs, catch quality or waiting time.','Luck of the Sea|Lure|Unbreaking|Mending|Curse of Vanishing'],
 ['Enchanting','Name an enchantment for a bow.','Think damage, knockback, fire or arrow supply.','Power|Punch|Flame|Infinity|Unbreaking|Mending|Curse of Vanishing'],
 ['Enchanting','Name an enchantment that can be applied to boots.','Think falls, water, soul sand or general armor protection.','Feather Falling|Depth Strider|Frost Walker|Soul Speed|Protection|Fire Protection|Blast Protection|Projectile Protection|Thorns|Unbreaking|Mending|Curse of Binding|Curse of Vanishing'],
 ['Brewing','Name an ingredient that can change a potion’s duration, strength or delivery.','Think redstone, bright Nether dust, or an explosive ingredient.','Redstone Dust|Glowstone Dust|Gunpowder|Dragon’s Breath'],
 ['Brewing','Name a positive effect you can get from a brewed potion.','Think speed, swimming, fire, darkness or recovery.','Speed|Strength|Regeneration|Instant Health|Fire Resistance|Water Breathing|Night Vision|Invisibility|Jump Boost|Slow Falling'],
 ['Village','Name a villager profession with a job-site block.','Think of the trades around food, armor, books or maps.','Armorer|Butcher|Cartographer|Cleric|Farmer|Fisherman|Fletcher|Leatherworker|Librarian|Mason|Shepherd|Toolsmith|Weaponsmith'],
 ['Village','Name a villager job-site block.','Think of a block with a specialized interface or crafting purpose.','Blast Furnace|Smoker|Cartography Table|Brewing Stand|Composter|Barrel|Fletching Table|Cauldron|Lectern|Stonecutter|Loom|Smithing Table|Grindstone']
].map(([category,question,hint,answers])=>({category,question,hint,answers:answers.split('|')}));
const bonusAliases = {
 netherbrickblock:'netherbricks', end:'theend',
 trialchamber:'trialchambers', cookedbeef:'steak',
 healing:'instanthealth', swiftness:'speed',
 leaping:'jumpboost', rails:'rail', redstone:'redstonedust',
 oakplanks:'oak',
 dragonbreath:'dragonsbreath', mobspawner:'spawner'
};
function bonusKey(s){
 const key=normal(s);
 return bonusAliases[key]||key;
}
function checkBonus(card,guess){
 const key=bonusKey(guess);
 const variants=new Set([key, key.endsWith('s')?key.slice(0,-1):key+'s']);
 return card.answers.find(a=>variants.has(bonusKey(a))) || null;
}
