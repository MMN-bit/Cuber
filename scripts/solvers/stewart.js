window.solver = new Solver()
solver.hint = function(){}
solver.logic = function( cube ){
	var solver = this
	// Function for returning the cube to its original state if fewer than a certain numbers of moves have been executed.
	// var history = cube.twistQueue.history
	// if( cube.isSolved() === true ){
	// 	cube.twistQueue.history = []
	// 	return false
	// }
	// if( history.length > 0){

	// 	var inverses = history.slice().reverse().map( function( twist ){
	// 		return twist.getInverse().command
	// 	})
	// 	cube.twistQueue.add.apply( cube.twistQueue, inverses )
	// 	cube.twistQueue.history = []
	// 	return
	// }

	var
	step,
	twist, i, j,
	relevant, irrelevant,
	targetCubelets, targetCubelet

	function showRelevant( group ){

		group
		.setOpacity( 1 )
		
	}
	function showIrrelevant( group ){

		group
		.setOpacity( 1 )
		
	}
	function showHighlighted( group ){

		
		return group
	}
	function isSolvedSafe( target, face ){

		if( target && target.isSolved instanceof Function ) return target.isSolved( face )
		return false
	}
	function queuePlan( moves ){

		cube.twistQueue.add.apply( cube.twistQueue, moves )
		return true
	}
	function isSecondLayerStage(){

		return cube.isSecondLayerRotated === true
	}
	
	function isCubeletInGroup( cubelet, group ){

		return group && group.cubelets && group.cubelets.indexOf( cubelet ) >= 0
	}

	if(
		isSolvedSafe( cube.down && cube.down.cross, DOWN ) &&
		//isSolvedSafe(cube.up && cube.up.cross, UP ) &&
		isSecondLayerSolved()
	) return false
	
	function getTopCornerSlots(){

		return [
			{ sideA: FRONT, sideB: RIGHT, upCorner: 'southEast' },
			{ sideA: RIGHT, sideB: BACK,  upCorner: 'northEast' },
			{ sideA: BACK,  sideB: LEFT,  upCorner: 'northWest' },
			{ sideA: LEFT,  sideB: FRONT, upCorner: 'southWest' }
		]
	}
	function isTopCornerSlotSolved( slot ){

		var c = cube.up[ slot.upCorner ]
		if( !c ) return false

		return (
			c.up.color === cube.up.color &&
			c[ slot.sideA.name ].color === cube[ slot.sideA.name ].color &&
			c[ slot.sideB.name ].color === cube[ slot.sideB.name ].color
		)
	}
	function isTopCornersSolved(){

		var slots = getTopCornerSlots(), s
		for( s = 0; s < slots.length; s ++ ){

			if( !isTopCornerSlotSolved( slots[ s ] )) return false
		}
		return true
	}
	function findCornerForSlot( slot ){

		var g = cube.corners.hasColors(
			cube.up.color,
			cube[ slot.sideA.name ].color,
			cube[ slot.sideB.name ].color
		)

		return g && g.cubelets.length ? g.cubelets[ 0 ] : null
	}
	function isCornerUnderSlot( corner, slot ){

		return (
			isCubeletInGroup( corner, cube.down ) &&
			isCubeletInGroup( corner, cube[ slot.sideA.name ] ) &&
			isCubeletInGroup( corner, cube[ slot.sideB.name ] )
		)
	}
	function getCornerDownSlot( corner ){

		var slots = getTopCornerSlots(), s, slot
		for( s = 0; s < slots.length; s ++ ){

			slot = slots[ s ]
			if(
				isCubeletInGroup( corner, cube.down ) &&
				isCubeletInGroup( corner, cube[ slot.sideA.name ] ) &&
				isCubeletInGroup( corner, cube[ slot.sideB.name ] )
			) return slot
		}
		return null
	}
	function getCornerUpSlot( corner ){

		var slots = getTopCornerSlots(), s, slot
		for( s = 0; s < slots.length; s ++ ){

			slot = slots[ s ]
			if( cube.up[ slot.upCorner ] === corner ) return slot
		}
		return null
	}
	function cornerRightTrigger( slot ){

		return [
			slot.sideB.initial.toLowerCase(),
			'd',
			slot.sideB.initial,
			'D'
		]
	}
	function getSecondLayerSlots(){

		return [
			{ sideA: FRONT, sideB: RIGHT },
			{ sideA: RIGHT, sideB: BACK  },
			{ sideA: BACK,  sideB: LEFT  },
			{ sideA: LEFT,  sideB: FRONT }
		]
	}
	function findEdgeByColors( colorA, colorB ){

		var g = cube.edges.hasColors( colorA, colorB )
		return g && g.cubelets.length ? g.cubelets[ 0 ] : null
	}
	function findSecondLayerEdgeForSlot( slot ){

		return findEdgeByColors(
			cube[ slot.sideA.name ].color,
			cube[ slot.sideB.name ].color
		)
	}
	function isSecondLayerSlotSolved( slot ){

		var edge = findSecondLayerEdgeForSlot( slot )
		if( !edge ) return false

		return (
			isCubeletInGroup( edge, cube.equator ) &&
			isCubeletInGroup( edge, cube[ slot.sideA.name ] ) &&
			isCubeletInGroup( edge, cube[ slot.sideB.name ] ) &&
			edge[ slot.sideA.name ].color === cube[ slot.sideA.name ].color &&
			edge[ slot.sideB.name ].color === cube[ slot.sideB.name ].color
		)
	}
	function isSecondLayerSolved(){

		var slots = getSecondLayerSlots(), s
		for( s = 0; s < slots.length; s ++ ){

			if( !isSecondLayerSlotSolved( slots[ s ] )) return false
		}
		return true
	}
	function getColorHomeDirection( color ){

		var center = cube.centers.hasColor( color ).cubelets[ 0 ], k
		if( !center ) return null

		for( k = 0; k < 6; k ++ ){

			if( center.faces[ k ].color === color ) return Direction.getDirectionById( k )
		}
		return null
	}
	function getCubeletColorDirections( cubelet ){

		var directions = [], k
		for( k = 0; k < 6; k ++ ){

			if( cubelet.faces[ k ].color !== COLORLESS ){
				directions.push( Direction.getDirectionById( k ))
			}
		}
		return directions
	}
	function getSecondLayerEquatorSlot( edge ){

		var slots = getSecondLayerSlots(), s, slot
		for( s = 0; s < slots.length; s ++ ){

			slot = slots[ s ]
			if(
				isCubeletInGroup( edge, cube.equator ) &&
				isCubeletInGroup( edge, cube[ slot.sideA.name ] ) &&
				isCubeletInGroup( edge, cube[ slot.sideB.name ] )
			) return slot
		}
		return null
	}
	function secondLayerRightInsertion( front, right ){

		if( cube.isSecondLayerRotated === true ){

			return [
				'U',
				right.initial,
				'u',
				right.initial.toLowerCase(),
				'u',
				front.initial.toLowerCase(),
				'U',
				front.initial
			]
		}

		return [
			'd',
			right.initial.toLowerCase(),
			'D',
			right.initial,
			'D',
			front.initial,
			'd',
			front.initial.toLowerCase()
		]
	}
	function secondLayerLeftInsertion( front, left ){

		if( cube.isSecondLayerRotated === true ){

			return [
				'u',
				left.initial.toLowerCase(),
				'U',
				left.initial,
				'U',
				front.initial,
				'u',
				front.initial.toLowerCase()
			]
		}

		return [
			'D',
			left.initial,
			'd',
			left.initial.toLowerCase(),
			'd',
			front.initial.toLowerCase(),
			'D',
			front.initial
		]
	}
	
	function getDownRotationPlan( fromDirection, toDirection ){

		if( !fromDirection || !toDirection ) return []

		var cw = 0, ccw = 0, probe = fromDirection
		while( probe !== toDirection && cw < 4 ){

			probe = DOWN.getClockwise( probe )
			cw ++
		}

		probe = fromDirection
		while( probe !== toDirection && ccw < 4 ){

			probe = DOWN.getAnticlockwise( probe )
			ccw ++
		}

		if( cw <= ccw ) return Array( cw ).fill( 'D' )
		return Array( ccw ).fill( 'd' )
	}
	function getSecondLayerRotationPlan( fromDirection, toDirection ){

		if( !fromDirection || !toDirection ) return []

		var cw = 0, ccw = 0, probe = fromDirection
		while( probe !== toDirection && cw < 4 ){

			probe = DOWN.getClockwise( probe )
			cw ++
		}

		probe = fromDirection
		while( probe !== toDirection && ccw < 4 ){

			probe = DOWN.getAnticlockwise( probe )
			ccw ++
		}

		if( cube.isSecondLayerRotated === true ){

			if( cw <= ccw ) return Array( cw ).fill( 'U' )
			return Array( ccw ).fill( 'u' )
		}

		if( cw <= ccw ) return Array( cw ).fill( 'D' )
		return Array( ccw ).fill( 'd' )
	}


	if( isSecondLayerStage() !== true && (
		isSolvedSafe( cube.up && cube.up.cross, UP ) === false ||
		cube.up.north.back.color  !== cube.back.color  ||
		cube.up.east.right.color  !== cube.right.color ||
		cube.up.south.front.color !== cube.front.color ||
		cube.up.west.left.color   !== cube.left.color )){
		cube.isSecondLayerRotated = false
			

		relevant = new Group()
		relevant.add(
			
			cube.edges.hasColor( cube.up.color ),
			cube.centers.hasColor( cube.up.color ),
			cube.back.origin,
			cube.right.origin,
			cube.front.origin,
			cube.left.origin
		)
		showRelevant( relevant )



		irrelevant = new Group( cube.cubelets )
		irrelevant.remove( relevant.cubelets )
		showIrrelevant( irrelevant )



		
		//  Search the DOWN FACE for Top Cross pieces.

		var targetCubelet = cube.down.edges.hasColor( cube.up.color )
		if( targetCubelet && targetCubelet.cubelets.length > 0 ){
			
			targetCubelet = targetCubelet.cubelets[ 0 ]
			showHighlighted( targetCubelet )

			//  Checks if the targetColor of the targetCubelet on the DOWN face or a side face

			for( i = 0; i < 6; i ++ ){

				if( targetCubelet.faces[ i ].color !== COLORLESS ){

					if( targetCubelet.faces[ i ].color === cube.up.color ){

						var targetCubelet_targetFace_direction = Direction.getDirectionById( i )
					}
					else {

						var 
						targetCubelet_partnerFace_direction = Direction.getDirectionById( i ),
						targetCubelet_partnerFace_color = targetCubelet.faces[ i ].color
					}
				}
			}

			//  TOP CROSS search along the BOTTOM LAYER			
			
			//  Checks if the targetFace of our targetCubelet is on the DOWN FACE

			if( targetCubelet_targetFace_direction === DOWN ){


				//  Cehcks if this Cubelet just a 180 degree twist away from the correct position
				
				if( targetCubelet_partnerFace_color === cube[ targetCubelet_partnerFace_direction.name ].color ){

					
					twist = targetCubelet_partnerFace_direction.initial
					cube.twistQueue.add( twist, twist )
					return true
				}

				
				//  Checks if the Cubelet is in the opposite position of the correct position
	

				else if( targetCubelet_partnerFace_color === cube[ targetCubelet_partnerFace_direction.getOpposite().name ].color ){

					
					twist = targetCubelet_partnerFace_direction.getOpposite().initial
					cube.twistQueue.add( 'dd', twist, twist )
					return true
				}


				// Checks if the Cubelet is adjacent to the correct position

				else {

					var 
					targetCubelet_partnerFace_cubeFaceOrigin = cube.equator.centers.hasColor( targetCubelet_partnerFace_color ).cubelets[ 0 ],
					targetCubelet_partnerFace_cubeFaceOrigin_direction

					for( i = 0; i < 6; i ++ ){

						if( targetCubelet_partnerFace_cubeFaceOrigin.faces[ i ].color !== COLORLESS ){

							targetCubelet_partnerFace_cubeFaceOrigin_direction = Direction.getDirectionById( i )
							break
						}
					}
					twist = 'd'					
					if( DOWN.getClockwise( targetCubelet_partnerFace_direction ) === targetCubelet_partnerFace_cubeFaceOrigin_direction )
						twist = 'D'
					cube.twistQueue.add( 
						
						twist,
						targetCubelet_partnerFace_cubeFaceOrigin_direction.initial,
						targetCubelet_partnerFace_cubeFaceOrigin_direction.initial
					)
					return true
				}
			}

			//  Checks if the Cubelet is on the correct face but rotated the wrong way

			else {

				var 
				targetCubelet_partnerFace_cubeFaceOrigin = cube.equator.centers.hasColor( targetCubelet_partnerFace_color ).cubelets[ 0 ],
				targetCubelet_partnerFace_cubeFaceOrigin_direction

				for( i = 0; i < 6; i ++ ){

					if( targetCubelet_partnerFace_cubeFaceOrigin.faces[ i ].color !== COLORLESS ){

						targetCubelet_partnerFace_cubeFaceOrigin_direction = Direction.getDirectionById( i )
						break
					}
				}


				//  Checks if the Cubelet is on the bottom face but not in the correct position

				if( targetCubelet_targetFace_direction === targetCubelet_partnerFace_cubeFaceOrigin_direction ){

					cube.twistQueue.add([ 'D', 'd' ].rand() )
				}

				else if( DOWN.getClockwise( targetCubelet_targetFace_direction ) === targetCubelet_partnerFace_cubeFaceOrigin_direction ){

					cube.twistQueue.add(

						targetCubelet_targetFace_direction.initial.toLowerCase(),
						targetCubelet_partnerFace_cubeFaceOrigin_direction.initial.toUpperCase()
					)
				}

				else if( DOWN.getAnticlockwise( targetCubelet_targetFace_direction ) === targetCubelet_partnerFace_cubeFaceOrigin_direction ){

					cube.twistQueue.add(

						targetCubelet_targetFace_direction.initial.toUpperCase(),
						targetCubelet_partnerFace_cubeFaceOrigin_direction.initial.toLowerCase(),
						targetCubelet_targetFace_direction.initial.toLowerCase()
					)
				}

				else {


					cube.twistQueue.add([ 'D', 'd' ].rand() )
				}
				

				return true
			}
		}

		//  TOP CROSS search among the Equator slice.

		var targetCubelet = cube.equator.edges.hasColor( cube.up.color )
		if( targetCubelet && targetCubelet.cubelets.length > 0 ){

			targetCubelet = targetCubelet.cubelets[ 0 ]
			showHighlighted( targetCubelet )

			for( i = 0; i < 6; i ++ ){

				if( targetCubelet.faces[ i ].color !== COLORLESS ){

					if( targetCubelet.faces[ i ].color === cube.up.color ){

						var targetCubelet_targetFace_direction = Direction.getDirectionById( i )
					}
					else {

						var 
						targetCubelet_partnerFace_direction = Direction.getDirectionById( i ),
						targetCubelet_partnerFace_color = targetCubelet.faces[ i ].color
					}
				}
			}

			var 
			targetCubelet_partnerFace_cubeFaceOrigin = cube.equator.centers.hasColor( targetCubelet_partnerFace_color ).cubelets[ 0 ],
			targetCubelet_partnerFace_cubeFaceOrigin_direction

			for( i = 0; i < 6; i ++ ){

				if( targetCubelet_partnerFace_cubeFaceOrigin.faces[ i ].color !== COLORLESS ){

					targetCubelet_partnerFace_cubeFaceOrigin_direction = Direction.getDirectionById( i )
				}
			}

			//  Cubelet is one twist away from solved.

			if( targetCubelet_partnerFace_direction === targetCubelet_partnerFace_cubeFaceOrigin_direction ){

				if( targetCubelet_partnerFace_direction.getClockwise( targetCubelet_targetFace_direction ) === UP ){

					cube.twistQueue.add( targetCubelet_partnerFace_direction.initial.toUpperCase() )
				}
				else {

					cube.twistQueue.add( targetCubelet_partnerFace_direction.initial.toLowerCase() )
				}
			}


			//  Cubelet is two twists away from being solved.

			else if( targetCubelet_targetFace_direction === targetCubelet_partnerFace_cubeFaceOrigin_direction ){

				if( targetCubelet_targetFace_direction.getClockwise( targetCubelet_partnerFace_direction ) === UP ){

					cube.twistQueue.add( 

						targetCubelet_partnerFace_direction.initial.toUpperCase(),
						'D',
						targetCubelet_partnerFace_cubeFaceOrigin_direction.initial.toUpperCase(),
						targetCubelet_partnerFace_cubeFaceOrigin_direction.initial.toUpperCase()
					)
				}
				else {

					cube.twistQueue.add( 

						targetCubelet_partnerFace_direction.initial.toLowerCase(),
						'd',
						targetCubelet_partnerFace_cubeFaceOrigin_direction.initial.toLowerCase(),
						targetCubelet_partnerFace_cubeFaceOrigin_direction.initial.toLowerCase()
					)					
				}
			}


			//  Cubelet is on the opposite side from needing one twist to be solved.

			else if( targetCubelet_partnerFace_direction.getOpposite() === targetCubelet_partnerFace_cubeFaceOrigin_direction ){

				twist = targetCubelet_partnerFace_direction.getOpposite().initial.toLowerCase()
				if( targetCubelet_partnerFace_direction.getOpposite().getClockwise( targetCubelet_targetFace_direction ) === UP ){

					twist = twist.toUpperCase()
				}
				cube.twistQueue.add( 

					targetCubelet_targetFace_direction.initial.toUpperCase(),
					targetCubelet_targetFace_direction.initial.toUpperCase(),
					twist
				)
			}


			else {

				twist = targetCubelet_partnerFace_direction.initial.toLowerCase()
				if( targetCubelet_partnerFace_direction.getClockwise( targetCubelet_targetFace_direction ) === DOWN ){

					twist = targetCubelet_partnerFace_direction.initial.toUpperCase()
				}
				cube.twistQueue.add( twist )

			}

			return true
		}

		//  TOP CROSS search among the Up face.

		var targetCubelets = cube.up.edges.hasColor( cube.up.color )
		if( targetCubelets && targetCubelets.cubelets.length > 0 ){


			for( i = 0; i < targetCubelets.cubelets.length; i ++ ){

				targetCubelet = targetCubelets.cubelets[ i ]

				for( j = 0; j < 6; j ++ ){

					if( targetCubelet.faces[ j ].color !== COLORLESS ){

						if( targetCubelet.faces[ j ].color === cube.up.color ){

							targetCubelet_targetFace_direction = Direction.getDirectionById( j )
							targetCubelet_targetFace_color = targetCubelet.faces[ j ].color
						}
						else {
						
							targetCubelet_partnerFace_direction = Direction.getDirectionById( j )
							targetCubelet_partnerFace_color = targetCubelet.faces[ j ].color
						}
					}
				}

				var 
				targetCubelet_partnerFace_cubeFaceOrigin = cube.equator.centers.hasColor( targetCubelet_partnerFace_color ).cubelets[ 0 ],
				targetCubelet_partnerFace_cubeFaceOrigin_direction

				for( j = 0; j < 6; j ++ ){

					if( targetCubelet_partnerFace_cubeFaceOrigin.faces[ j ].color !== COLORLESS ){

						targetCubelet_partnerFace_cubeFaceOrigin_direction = Direction.getDirectionById( j )
					}
				}

				var
				positionCorrect = false,
				orientationCorrect = false,
				neighborFace,
				neighborFace_direction

				neighborFace_direction = targetCubelet_targetFace_direction === UP ? targetCubelet_partnerFace_direction : targetCubelet_targetFace_direction
				if( cube[ neighborFace_direction.name ].color === targetCubelet_partnerFace_color ){
					
					positionCorrect = true
				}
				if( targetCubelet_targetFace_direction === UP ) orientationCorrect = true
				if( positionCorrect === true && orientationCorrect === true ){

				}
				else if( positionCorrect === true && orientationCorrect === false ){					
					cube.twistQueue.add(

						targetCubelet_targetFace_direction.initial.toUpperCase(),
						targetCubelet_targetFace_direction.initial.toUpperCase(),
						'D',
						targetCubelet_targetFace_direction.getClockwise( UP ).initial.toUpperCase(),
						targetCubelet_targetFace_direction.initial.toLowerCase(),
						targetCubelet_targetFace_direction.getClockwise( UP ).initial.toLowerCase()//  Just incase this part of the cross was already solved!

					)
					return true
				}
				else if( positionCorrect === false ){
					cube.twistQueue.add(

						neighborFace_direction.initial.toUpperCase(),
						neighborFace_direction.initial.toUpperCase()
					)
					return true
				}
			}
		}

	}

	// Checks if the second layer is solved and the top coreners are solved if there is a chance to skip this step.
	else if( isSecondLayerStage() !== true && isTopCornersSolved() === false ){
		cube.isSecondLayerRotated = false

		var slots = getTopCornerSlots(), s
		for( s = 0; s < slots.length; s ++ ){

			var slot = slots[ s ]
			if( isTopCornerSlotSolved( slot )) continue

			var targetCorner = findCornerForSlot( slot )
			if( !targetCorner ) continue

			if( isCubeletInGroup( targetCorner, cube.up )){

				var currentUpSlot = getCornerUpSlot( targetCorner )
				if( currentUpSlot ) return queuePlan( cornerRightTrigger( currentUpSlot ) )
				return queuePlan( [ slot.sideB.initial.toLowerCase(), 'd', slot.sideB.initial, 'D' ] )
			}

			var downSlot = getCornerDownSlot( targetCorner )
			if( downSlot && downSlot !== slot ){

				var alignPlan = getDownRotationPlan( downSlot.sideA, slot.sideA )
				if( alignPlan.length ) return queuePlan( alignPlan )
			}

			if( isCornerUnderSlot( targetCorner, slot )){

				return queuePlan( cornerRightTrigger( slot ) )
			}

			return queuePlan( [ 'D' ] )
		}

		return queuePlan([ 'D' ] )
	}
	else if( isSecondLayerSolved() === false ){
		// Rotates cube 180 degrees after the second layer has been solved. Used to demonstrate the beginner way of doing the intuitive steps.
		if( isSecondLayerStage() !== true ){

			cube.isSecondLayerRotated = true
			return queuePlan([ 'X', 'X' ] )
		}

		var middleSlots = getSecondLayerSlots(), m
		var secondLayerWorkingDirection = cube.isSecondLayerRotated === true ? UP : DOWN
		var secondLayerWorkingGroup = cube[ secondLayerWorkingDirection.name ]

		relevant = new Group()
		for( m = 0; m < middleSlots.length; m ++ ){

			var relevantEdge = findSecondLayerEdgeForSlot( middleSlots[ m ] )
			if( relevantEdge ) relevant.add( relevantEdge )
		}
		relevant.add( cube.front.origin, cube.right.origin, cube.back.origin, cube.left.origin )
		showRelevant( relevant )

		irrelevant = new Group( cube.cubelets )
		irrelevant.remove( relevant.cubelets )
		showIrrelevant( irrelevant )

		for( m = 0; m < middleSlots.length; m ++ ){

			var middleSlot = middleSlots[ m ]
			if( isSecondLayerSlotSolved( middleSlot )) continue

			var targetEdge = findSecondLayerEdgeForSlot( middleSlot )
			if( !targetEdge ) continue

			showHighlighted( targetEdge )

			if( isCubeletInGroup( targetEdge, cube.equator )){

				var currentSlot = getSecondLayerEquatorSlot( targetEdge )
				if( currentSlot ){

					return queuePlan( secondLayerRightInsertion( currentSlot.sideA, currentSlot.sideB ))
				}
			}

			if( isCubeletInGroup( targetEdge, secondLayerWorkingGroup )){

				var edgeDirections = getCubeletColorDirections( targetEdge ),
					directionIndex,
					visibleDirection = null,
					visibleColor = null,
					workingColor = null

				for( directionIndex = 0; directionIndex < edgeDirections.length; directionIndex ++ ){

					var edgeDirection = edgeDirections[ directionIndex ]
					if( edgeDirection === secondLayerWorkingDirection ) workingColor = targetEdge[ secondLayerWorkingDirection.name ].color
					else {

						visibleDirection = edgeDirection
						visibleColor = targetEdge[ edgeDirection.name ].color
					}
				}

				if( !visibleDirection || !visibleColor || !workingColor ) return queuePlan([ cube.isSecondLayerRotated === true ? 'U' : 'D' ] )

				var frontHome = getColorHomeDirection( visibleColor ),
					sideHome = getColorHomeDirection( workingColor ),
					alignMiddlePlan = getSecondLayerRotationPlan( visibleDirection, frontHome )

				if( alignMiddlePlan.length ) return queuePlan( alignMiddlePlan )

				if( DOWN.getClockwise( frontHome ) === sideHome ){

					return queuePlan( secondLayerRightInsertion( frontHome, sideHome ))
				}
				if( DOWN.getAnticlockwise( frontHome ) === sideHome ){

					return queuePlan( secondLayerLeftInsertion( frontHome, sideHome ))
				}
			}

			return queuePlan([ cube.isSecondLayerRotated === true ? 'U' : 'D' ] )
		}

		return queuePlan([ cube.isSecondLayerRotated === true ? 'U' : 'D' ] )
	}

	return false
}
