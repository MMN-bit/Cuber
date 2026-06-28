
window.RouxSolver = new Solver()
RouxSolver.hint = function(){}
RouxSolver.logic = function( cube ){


	var solver = this

	var
	step,
	twist, i, j,
	targetCubelet,
	targetCubelet_targetFace_direction,
	targetCubelet_partnerFace_direction,
	targetCubelet_partnerFace_color


	function isSolvedSafe( target, face ){

		if( target && target.isSolved instanceof Function ) return target.isSolved( face )
		return false
	}
	
	function queuePlan( moves ){

		cube.twistQueue.add.apply( cube.twistQueue, moves )
		return true
	}

	function isCubeletInGroup( cubelet, group ){

		return group && group.cubelets && group.cubelets.indexOf( cubelet ) >= 0
	}


	function areTwoOppositeEdgesSolved(){

		return (
			cube.up.west.up.color   === cube.up.color   &&
			cube.up.west.left.color === cube.left.color &&
			cube.up.east.up.color   === cube.up.color   &&
			cube.up.east.right.color === cube.right.color
		)
	}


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


	function findTargetEdgeIn( group ){

		var le = group.hasColors( cube.up.color, cube.left.color )
		if( le && le.cubelets.length > 0 ) return le.cubelets[ 0 ]

		var re = group.hasColors( cube.up.color, cube.right.color )
		if( re && re.cubelets.length > 0 ) return re.cubelets[ 0 ]

		return null
	}


	function extractFaceInfo( cubelet ){

		targetCubelet_targetFace_direction  = null
		targetCubelet_partnerFace_direction = null
		targetCubelet_partnerFace_color     = null

		for( var k = 0; k < 6; k ++ ){

			if( cubelet.faces[ k ].color !== COLORLESS ){

				if( cubelet.faces[ k ].color === cube.up.color ){

					targetCubelet_targetFace_direction = Direction.getDirectionById( k )
				}
				else {

					targetCubelet_partnerFace_direction = Direction.getDirectionById( k )
					targetCubelet_partnerFace_color     = cubelet.faces[ k ].color
				}
			}
		}
	}


	//  Return the Direction that a given centre colour lives on.

	function getPartnerFaceOriginDirection( color ){

		var origin = cube.equator.centers.hasColor( color ).cubelets[ 0 ]
		for( var k = 0; k < 6; k ++ ){

			if( origin.faces[ k ].color !== COLORLESS ){

				return Direction.getDirectionById( k )
			}
		}
		return null
	}


	//  Second layer helpers (ported from Stewart solver)

	function isSecondLayerStage(){

		return cube.isSecondLayerRotated === true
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


	if( isSecondLayerSolved() === true && isTopCornersSolved() === true ) return solveRouxTop()

	if( isSecondLayerStage() === false && areTwoOppositeEdgesSolved() === false ){

	targetCubelet = findTargetEdgeIn( cube.down.edges )

	if( targetCubelet ){

		extractFaceInfo( targetCubelet )

		var partnerOriginDir = getPartnerFaceOriginDirection( targetCubelet_partnerFace_color )

		if( targetCubelet_targetFace_direction === DOWN ){

			if( targetCubelet_partnerFace_color === cube[ targetCubelet_partnerFace_direction.name ].color ){

				twist = targetCubelet_partnerFace_direction.initial
				cube.twistQueue.add( twist, twist )
				return true
			}


			else if( targetCubelet_partnerFace_color === cube[ targetCubelet_partnerFace_direction.getOpposite().name ].color ){

				twist = targetCubelet_partnerFace_direction.getOpposite().initial
				cube.twistQueue.add( 'dd', twist, twist )
				return true
			}


			else {

				twist = 'd'
				if( DOWN.getClockwise( targetCubelet_partnerFace_direction ) === partnerOriginDir )
					twist = 'D'

				cube.twistQueue.add(
					twist,
					partnerOriginDir.initial,
					partnerOriginDir.initial
				)
				return true
			}
		}


		else {

			if( targetCubelet_targetFace_direction === partnerOriginDir ){

				cube.twistQueue.add( [ 'D', 'd' ].rand() )
			}
			else if( DOWN.getClockwise( targetCubelet_targetFace_direction ) === partnerOriginDir ){

				cube.twistQueue.add(
					targetCubelet_targetFace_direction.initial.toLowerCase(),
					partnerOriginDir.initial.toUpperCase()
				)
			}
			else if( DOWN.getAnticlockwise( targetCubelet_targetFace_direction ) === partnerOriginDir ){

				cube.twistQueue.add(
					targetCubelet_targetFace_direction.initial.toUpperCase(),
					partnerOriginDir.initial.toLowerCase(),
					targetCubelet_targetFace_direction.initial.toLowerCase()
				)
			}
			else {

				cube.twistQueue.add( [ 'D', 'd' ].rand() )
			}

			return true
		}
	}




	targetCubelet = findTargetEdgeIn( cube.equator.edges )

	if( targetCubelet ){

		extractFaceInfo( targetCubelet )

		var partnerOriginDir = getPartnerFaceOriginDirection( targetCubelet_partnerFace_color )


		if( targetCubelet_partnerFace_direction === partnerOriginDir ){

			if( targetCubelet_partnerFace_direction.getClockwise( targetCubelet_targetFace_direction ) === UP ){

				cube.twistQueue.add( targetCubelet_partnerFace_direction.initial.toUpperCase() )
			}
			else {

				cube.twistQueue.add( targetCubelet_partnerFace_direction.initial.toLowerCase() )
			}
		}

		else if( targetCubelet_targetFace_direction === partnerOriginDir ){

			if( targetCubelet_targetFace_direction.getClockwise( targetCubelet_partnerFace_direction ) === UP ){

				cube.twistQueue.add(
					targetCubelet_partnerFace_direction.initial.toUpperCase(),
					'D',
					partnerOriginDir.initial.toUpperCase(),
					partnerOriginDir.initial.toUpperCase()
				)
			}
			else {

				cube.twistQueue.add(
					targetCubelet_partnerFace_direction.initial.toLowerCase(),
					'd',
					partnerOriginDir.initial.toLowerCase(),
					partnerOriginDir.initial.toLowerCase()
				)
			}
		}

		else if( targetCubelet_partnerFace_direction.getOpposite() === partnerOriginDir ){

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


	var upTargets = []

	var upLeft  = cube.up.edges.hasColors( cube.up.color, cube.left.color  )
	var upRight = cube.up.edges.hasColors( cube.up.color, cube.right.color )

	if( upLeft  && upLeft.cubelets.length  ) upTargets.push( upLeft.cubelets[ 0 ]  )
	if( upRight && upRight.cubelets.length ) upTargets.push( upRight.cubelets[ 0 ] )

	for( i = 0; i < upTargets.length; i ++ ){

		targetCubelet = upTargets[ i ]

		var tcTargetDir  = null, tcPartnerDir = null, tcPartnerColor = null, tcTargetColor = null

		for( j = 0; j < 6; j ++ ){

			if( targetCubelet.faces[ j ].color !== COLORLESS ){

				if( targetCubelet.faces[ j ].color === cube.up.color ){

					tcTargetDir   = Direction.getDirectionById( j )
					tcTargetColor = targetCubelet.faces[ j ].color
				}
				else {

					tcPartnerDir   = Direction.getDirectionById( j )
					tcPartnerColor = targetCubelet.faces[ j ].color
				}
			}
		}

		var neighborDir       = tcTargetDir === UP ? tcPartnerDir : tcTargetDir
		var positionCorrect   = cube[ neighborDir.name ].color === tcPartnerColor
		var orientationCorrect = tcTargetDir === UP


		if( positionCorrect && orientationCorrect ) continue


		if( positionCorrect && !orientationCorrect ){

			cube.twistQueue.add(
				tcTargetDir.initial.toUpperCase(),
				tcTargetDir.initial.toUpperCase(),
				'D',
				tcTargetDir.getClockwise( UP ).initial.toUpperCase(),
				tcTargetDir.initial.toLowerCase(),
				tcTargetDir.getClockwise( UP ).initial.toLowerCase()
			)
			return true
		}


		cube.twistQueue.add(
			neighborDir.initial.toUpperCase(),
			neighborDir.initial.toUpperCase()
		)
		return true
	}



		cube.twistQueue.add( 'D' )
		return true

	}

	if( isSecondLayerStage() === false && isTopCornersSolved() === false ){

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

		return queuePlan( [ 'D' ] )
	}

	if( isSecondLayerSolved() === false ){

		if( isSecondLayerStage() !== true ){

			cube.isSecondLayerRotated = true
			return queuePlan([ 'X', 'X' ])
		}

		var middleSlots = getSecondLayerSlots(), m
		var secondLayerWorkingDirection = cube.isSecondLayerRotated === true ? UP : DOWN
		var secondLayerWorkingGroup = cube[ secondLayerWorkingDirection.name ]

		for( m = 0; m < middleSlots.length; m ++ ){

			var middleSlot = middleSlots[ m ]
			if( isSecondLayerSlotSolved( middleSlot )) continue

			var targetEdge = findSecondLayerEdgeForSlot( middleSlot )
			if( !targetEdge ) continue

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

				if( !visibleDirection || !visibleColor || !workingColor ) return queuePlan([ cube.isSecondLayerRotated === true ? 'U' : 'D' ])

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


			if( isCubeletInGroup( targetEdge, cube.down )){

				if( isCubeletInGroup( targetEdge, cube.front )){

					return queuePlan([ 'm', 'U', 'M' ])
				}
				if( isCubeletInGroup( targetEdge, cube.back )){

					return queuePlan([ 'M', 'U', 'm' ])
				}
			}

			return queuePlan([ cube.isSecondLayerRotated === true ? 'U' : 'D' ])
		}

		return queuePlan([ cube.isSecondLayerRotated === true ? 'U' : 'D' ])
	}


	function solveRouxTop(){

		var upCornersSolved = isSolvedSafe(cube.up.corners, UP)

		if(upCornersSolved === true){
			// CMLL - O
			if(cube.front.northWest.front.color === cube.right.northEast.right.color && cube.front.northEast.front.color === cube.right.northEast.back.color && 
				cube.front.northEast.right.color === cube.left.northEast.back.color && cube.front.northWest.left.color === cube.left.northEast.left.color){
					Algorithm.executeNamed('cmll_OA')
					return true
				}

			else if(cube.front.northWest.front.color === cube.left.northEast.back.color && cube.front.northEast.front.color === cube.right.northEast.back.color && 
				cube.front.northEast.right.color === cube.front.northWest.left.color && cube.left.northEast.left.color === cube.right.northEast.right.color){
					Algorithm.executeNamed('cmll_OD')
					return true
				}
			
			else {
				//EO - edge oriantation

				if((cube.left.east.up.color === cube.up.color || cube.left.east.up.color === cube.down.color) && 
						(cube.back.east.up.color === cube.up.color || cube.back.east.up.color === cube.down.color) && 
						(cube.right.north.up.color === cube.up.color || cube.right.north.up.color === cube.down.color) &&
						cube.front.north.up.color !== cube.up.color && cube.front.north.up.color !== cube.down.color &&
						(cube.front.south.down.color === cube.down.color || cube.front.south.down.color === cube.up.color) &&
						cube.back.west.down.color !== cube.down.color && cube.back.west.down.color !== cube.up.color){
						Algorithm.executeNamed('eo_1Top_1Bot')
						return true
					}

					if((cube.left.east.up.color === cube.up.color || cube.left.east.up.color === cube.down.color) && 
						cube.back.east.up.color !== cube.up.color && cube.back.east.up.color !== cube.down.color && 
						(cube.right.north.up.color === cube.up.color || cube.right.north.up.color === cube.down.color) &&
						(cube.front.north.up.color === cube.up.color || cube.front.north.up.color === cube.down.color) &&
						cube.front.south.down.color !== cube.down.color && cube.front.south.down.color !== cube.up.color &&
						(cube.back.west.down.color === cube.down.color || cube.back.west.down.color === cube.up.color)){
						Algorithm.executeNamed('eo_1Top_1BotReverse')
						return true
					}

				if(cube.left.east.up.color !== cube.up.color && cube.back.east.up.color !== cube.up.color &&  
						cube.left.east.up.color !== cube.down.color && cube.back.east.up.color !== cube.down.color && 
						cube.front.south.down.color !== cube.down.color && cube.back.west.down.color !== cube.down.color && 
						cube.front.south.down.color !== cube.up.color && cube.back.west.down.color !== cube.up.color &&
						(cube.right.north.up.color === cube.up.color || cube.right.north.up.color === cube.down.color) ){
						Algorithm.executeNamed('eo_Adj_2')
						return true
					}

				if(cube.left.east.up.color !== cube.up.color && cube.left.east.up.color !== cube.down.color &&
						(cube.back.east.up.color === cube.up.color || cube.back.east.up.color === cube.down.color) && 
						(cube.front.north.up.color === cube.up.color || cube.front.north.up.color === cube.down.color) &&
						cube.front.south.down.color !== cube.down.color && cube.back.west.down.color !== cube.down.color && 
						cube.front.south.down.color !== cube.up.color && cube.back.west.down.color !== cube.up.color &&
						cube.right.north.up.color !== cube.up.color && cube.right.north.up.color !== cube.down.color ){
						Algorithm.executeNamed('eo_2Top_2Bot')
						return true
					}

				if((cube.left.east.up.color === cube.up.color || cube.left.east.up.color === cube.down.color) &&
						(cube.back.east.up.color === cube.up.color || cube.back.east.up.color === cube.down.color) && 
						(cube.front.north.up.color === cube.up.color || cube.front.north.up.color === cube.down.color) &&
						cube.front.south.down.color !== cube.down.color && cube.back.west.down.color !== cube.down.color && 
						cube.front.south.down.color !== cube.up.color && cube.back.west.down.color !== cube.up.color &&
						(cube.right.north.up.color === cube.up.color || cube.right.north.up.color === cube.down.color) ){
						Algorithm.executeNamed('eo_2Bot')
						return true
					}

				if((cube.left.east.up.color === cube.up.color || cube.left.east.up.color === cube.down.color) && 
						cube.back.east.up.color !== cube.up.color && cube.back.east.up.color !== cube.down.color && 
						(cube.right.north.up.color === cube.up.color || cube.right.north.up.color === cube.down.color) &&
						cube.front.north.up.color !== cube.up.color && cube.front.north.up.color !== cube.down.color &&
						(cube.front.south.down.color === cube.down.color || cube.front.south.down.color === cube.up.color) &&
						(cube.back.west.down.color === cube.down.color || cube.back.west.down.color === cube.up.color)){
						Algorithm.executeNamed('eo_2TopOpp')
						return true
					}

				if(cube.left.east.up.color !== cube.up.color && cube.left.east.up.color !== cube.down.color && 
						cube.back.east.up.color !== cube.up.color && cube.back.east.up.color !== cube.down.color && 
						(cube.right.north.up.color === cube.up.color || cube.right.north.up.color === cube.down.color) &&
						(cube.front.north.up.color === cube.up.color || cube.front.north.up.color === cube.down.color) &&
						(cube.front.south.down.color === cube.down.color || cube.front.south.down.color === cube.up.color) &&
						(cube.back.west.down.color === cube.down.color || cube.back.west.down.color === cube.up.color)){
						Algorithm.executeNamed('eo_2TopAdj')
						return true
					}

				if(cube.left.east.up.color !== cube.up.color && cube.left.east.up.color !== cube.down.color && 
						cube.back.east.up.color !== cube.up.color && cube.back.east.up.color !== cube.down.color && 
						cube.right.north.up.color !== cube.up.color && cube.right.north.up.color !== cube.down.color &&
						cube.front.north.up.color !== cube.up.color && cube.front.north.up.color !== cube.down.color &&
						(cube.front.south.down.color === cube.down.color || cube.front.south.down.color === cube.up.color) &&
						(cube.back.west.down.color === cube.down.color || cube.back.west.down.color === cube.up.color)){
						Algorithm.executeNamed('eo_4Top')
						return true
					}

				if(cube.left.east.up.color !== cube.up.color && cube.left.east.up.color !== cube.down.color && 
						(cube.back.east.up.color === cube.up.color || cube.back.east.up.color === cube.down.color) && 
						cube.right.north.up.color !== cube.up.color && cube.right.north.up.color !== cube.down.color &&
						cube.front.north.up.color !== cube.up.color && cube.front.north.up.color !== cube.down.color &&
						cube.front.south.down.color !== cube.down.color && cube.front.south.down.color !== cube.up.color &&
						(cube.back.west.down.color === cube.down.color || cube.back.west.down.color === cube.up.color)){
						Algorithm.executeNamed('eo_2Top_2Front')
						return true
					}

				if(cube.left.east.up.color !== cube.up.color && cube.left.east.up.color !== cube.down.color && 
						cube.back.east.up.color !== cube.up.color && cube.back.east.up.color !== cube.down.color && 
						cube.right.north.up.color !== cube.up.color && cube.right.north.up.color !== cube.down.color &&
						(cube.front.north.up.color === cube.up.color || cube.front.north.up.color === cube.down.color) &&
						(cube.front.south.down.color === cube.down.color || cube.front.south.down.color === cube.up.color) &&
						cube.back.west.down.color !== cube.down.color && cube.back.west.down.color !== cube.up.color){
						Algorithm.executeNamed('eo_2Top_2Back')
						return true
					}

				if(cube.left.east.up.color !== cube.up.color && cube.left.east.up.color !== cube.down.color && 
						cube.back.east.up.color !== cube.up.color && cube.back.east.up.color !== cube.down.color && 
						cube.right.north.up.color !== cube.up.color && cube.right.north.up.color !== cube.down.color &&
						cube.front.north.up.color !== cube.up.color && cube.front.north.up.color !== cube.down.color &&
						(cube.front.south.down.color === cube.down.color || cube.front.south.down.color === cube.up.color) &&
						(cube.back.west.down.color === cube.down.color || cube.back.west.down.color === cube.up.color)){
						Algorithm.executeNamed('eo_4Top')
						return true
					}

				if(cube.left.east.up.color !== cube.up.color && cube.back.east.up.color !== cube.up.color && 
						cube.left.east.up.color !== cube.down.color && cube.back.east.up.color !== cube.down.color && 
						cube.right.north.up.color !== cube.up.color && cube.right.north.up.color !== cube.down.color &&
						cube.front.north.up.color !== cube.up.color && cube.front.north.up.color !== cube.down.color &&
						cube.front.south.down.color !== cube.down.color && cube.back.west.down.color !== cube.down.color && 
						cube.front.south.down.color !== cube.up.color && cube.back.west.down.color !== cube.up.color){
						Algorithm.executeNamed('eo_All6')
						return true
					}
				
			}                          

		}
		else if( upCornersSolved === false ){
			//CMLL - H
			if(cube.front.northWest.front.color === cube.front.northEast.front.color && cube.front.northEast.front.color === cube.right.northEast.back.color 
				&& cube.right.northEast.back.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.up.color &&
				cube.front.northWest.up.color === cube.left.northEast.up.color && cube.front.northEast.up.color === cube.right.northEast.up.color &&
				cube.front.northWest.left.color === cube.front.northEast.right.color && cube.left.northEast.left.color === cube.right.northEast.right.color){
					Algorithm.executeNamed('cmll_HC')
				}

			if(cube.front.northWest.front.color === cube.front.northEast.front.color && cube.front.northEast.front.color === cube.right.northEast.back.color 
				&& cube.right.northEast.back.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.up.color &&
				cube.front.northWest.up.color === cube.right.northEast.right.color && cube.front.northEast.up.color === cube.right.northEast.up.color &&
				cube.front.northWest.left.color === cube.left.northEast.left.color && cube.left.northEast.up.color === cube.right.northWest.right.color){
					Algorithm.executeNamed('cmll_HC1')
					return true
				}

			if(cube.front.northWest.front.color === cube.front.northEast.front.color && cube.front.northEast.front.color === cube.right.northEast.back.color 
				&& cube.right.northEast.back.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.up.color &&
				cube.front.northWest.up.color === cube.front.northEast.up.color && cube.front.northEast.right.color === cube.right.northEast.right.color &&
				cube.front.northWest.left.color === cube.left.northEast.left.color && cube.left.northEast.up.color === cube.right.northEast.up.color){
					Algorithm.executeNamed('cmll_HR')
					return true
				}

			if(cube.front.northWest.front.color === cube.front.northEast.front.color && cube.front.northEast.front.color === cube.right.northEast.back.color 
				&& cube.right.northEast.back.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.up.color &&
				cube.front.northWest.up.color === cube.front.northEast.up.color && cube.front.northEast.right.color === cube.left.northEast.up.color &&
				cube.front.northWest.left.color === cube.right.northEast.up.color && cube.left.northEast.left.color === cube.right.northEast.right.color){
					Algorithm.executeNamed('cmll_HR1')
					return true
				}

			//CMLL - Pi

			if(cube.front.northEast.front.color === cube.right.northEast.back.color && cube.right.northEast.back.color === cube.front.northWest.left.color 
				&& cube.front.northWest.left.color === cube.left.northEast.left.color && cube.front.northEast.front.color === cube.up.color &&
				cube.front.northWest.front.color === cube.left.northEast.back.color && cube.front.northWest.up.color === cube.front.northEast.right.color &&
				cube.front.northEast.up.color === cube.right.northEast.up.color && cube.left.northEast.up.color === cube.right.northEast.right.color){
					Algorithm.executeNamed('cmll_PiRB')
					return true
				}

			if(cube.front.northEast.front.color === cube.right.northEast.back.color && cube.right.northEast.back.color === cube.front.northWest.left.color 
				&& cube.front.northWest.left.color === cube.left.northEast.left.color && cube.front.northEast.front.color === cube.up.color &&
				cube.front.northWest.front.color === cube.right.northEast.right.color && cube.front.northWest.up.color === cube.front.northEast.right.color &&
				cube.front.northEast.up.color === cube.left.northEast.up.color && cube.left.northEast.back.color === cube.right.northEast.up.color){
					Algorithm.executeNamed('cmll_PiDS')
					return true
				}

			if(cube.front.northEast.front.color === cube.right.northEast.back.color && cube.right.northEast.back.color === cube.front.northWest.left.color 
				&& cube.front.northWest.left.color === cube.left.northEast.left.color && cube.front.northEast.front.color === cube.up.color &&
				cube.front.northWest.front.color === cube.left.northEast.back.color && cube.front.northWest.up.color === cube.right.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.up.color && cube.right.northEast.right.color === cube.front.northEast.right.color){
					Algorithm.executeNamed('cmll_PiX')
					return true
				}

			if(cube.front.northEast.front.color === cube.right.northEast.back.color && cube.right.northEast.back.color === cube.front.northWest.left.color 
				&& cube.front.northWest.left.color === cube.left.northEast.left.color && cube.front.northEast.front.color === cube.up.color &&
				cube.front.northWest.front.color === cube.front.northEast.up.color && cube.front.northWest.up.color === cube.right.northEast.up.color &&
				cube.left.northEast.up.color === cube.right.northEast.right.color && cube.front.northEast.right.color === cube.left.northEast.back.color){
					Algorithm.executeNamed('cmll_PiUS')
					return true
				}

			if(cube.front.northEast.front.color === cube.right.northEast.back.color && cube.right.northEast.back.color === cube.front.northWest.left.color 
				&& cube.front.northWest.left.color === cube.left.northEast.left.color && cube.front.northEast.front.color === cube.up.color &&
				cube.front.northWest.front.color === cube.right.northEast.right.color && cube.front.northWest.up.color === cube.left.northEast.up.color &&
				cube.front.northEast.up.color === cube.right.northEast.up.color && cube.front.northEast.right.color === cube.left.northEast.back.color){
					Algorithm.executeNamed('cmll_PiC')
					return true
				}

			if(cube.front.northEast.front.color === cube.right.northEast.back.color && cube.right.northEast.back.color === cube.front.northWest.left.color 
				&& cube.front.northWest.left.color === cube.left.northEast.left.color && cube.front.northEast.front.color === cube.up.color &&
				cube.front.northWest.front.color === cube.front.northEast.up.color && cube.front.northWest.up.color === cube.left.northEast.up.color &&
				cube.front.northEast.right.color === cube.right.northEast.right.color && cube.right.northEast.up.color === cube.left.northEast.back.color){
					Algorithm.executeNamed('cmll_PiLB')
					return true
				}

			//CMLL - U

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.right.northEast.up.color && cube.front.northEast.front.color === cube.right.northEast.right.color &&
				cube.front.northWest.left.color === cube.left.northEast.up.color && cube.front.northEast.right.color === cube.left.northEast.left.color){
					Algorithm.executeNamed('cmll_UUS')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.left.northEast.left.color && cube.front.northEast.front.color === cube.left.northEast.up.color &&
				cube.front.northWest.left.color === cube.right.northEast.right.color && cube.front.northEast.right.color === cube.right.northEast.up.color){
					Algorithm.executeNamed('cmll_UDS')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.front.northEast.front.color && cube.front.northEast.right.color === cube.right.northEast.up.color &&
				cube.front.northWest.left.color === cube.left.northEast.up.color && cube.left.northEast.left.color === cube.right.northEast.right.color){
					Algorithm.executeNamed('cmll_UBR')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.front.northEast.front.color && cube.front.northEast.right.color === cube.left.northEast.left.color &&
				cube.front.northWest.left.color === cube.right.northEast.right.color && cube.left.northEast.up.color === cube.right.northEast.up.color){
					Algorithm.executeNamed('cmll_UR')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.right.northEast.up.color && cube.front.northEast.front.color === cube.left.northEast.up.color &&
				cube.front.northWest.left.color === cube.front.northEast.right.color && cube.left.northEast.left.color === cube.right.northEast.right.color){
					Algorithm.executeNamed('cmll_UX')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.left.northEast.left.color && cube.front.northEast.front.color === cube.right.northEast.right.color &&
				cube.front.northWest.left.color === cube.front.northEast.right.color && cube.left.northEast.up.color === cube.right.northEast.up.color){
					Algorithm.executeNamed('cmll_UUR')
					return true
				}
			
			//CMLL - T

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.left.color && cube.left.northEast.left.color === cube.right.northEast.right.color &&
				cube.front.northWest.front.color === cube.left.northEast.up.color && cube.front.northEast.front.color === cube.left.northEast.back.color &&
				cube.front.northWest.left.color === cube.right.northEast.up.color && cube.front.northEast.right.color === cube.right.northEast.back.color){
					Algorithm.executeNamed('cmll_TLB')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.left.color && cube.left.northEast.left.color === cube.right.northEast.right.color &&
				cube.front.northWest.front.color === cube.right.northEast.back.color && cube.front.northEast.front.color === cube.right.northEast.up.color &&
				cube.front.northWest.left.color === cube.left.northEast.back.color && cube.front.northEast.right.color === cube.left.northEast.up.color){
					Algorithm.executeNamed('cmll_TRB')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.left.color && cube.left.northEast.left.color === cube.right.northEast.right.color &&
				cube.front.northWest.front.color === cube.front.northEast.front.color && cube.front.northEast.right.color === cube.right.northEast.back.color &&
				cube.front.northWest.left.color === cube.left.northEast.back.color && cube.left.northEast.up.color === cube.right.northEast.up.color){
					Algorithm.executeNamed('cmll_TR')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.left.color && cube.left.northEast.left.color === cube.right.northEast.right.color &&
				cube.front.northWest.front.color === cube.front.northEast.front.color && cube.front.northEast.right.color === cube.left.northEast.up.color &&
				cube.front.northWest.left.color === cube.right.northEast.up.color && cube.left.northEast.back.color === cube.right.northEast.back.color){
					Algorithm.executeNamed('cmll_TBR')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.left.color && cube.left.northEast.left.color === cube.right.northEast.right.color &&
				cube.front.northWest.front.color === cube.right.northEast.back.color && cube.front.northEast.front.color === cube.left.northEast.back.color &&
				cube.front.northWest.left.color === cube.front.northEast.right.color && cube.left.northEast.up.color === cube.right.northEast.up.color){
					Algorithm.executeNamed('cmll_TTR')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northWest.up.color === cube.front.northEast.up.color &&
				cube.front.northEast.up.color === cube.left.northEast.left.color && cube.left.northEast.left.color === cube.right.northEast.right.color &&
				cube.front.northWest.front.color === cube.left.northEast.up.color && cube.front.northEast.front.color === cube.right.northEast.up.color &&
				cube.front.northWest.left.color === cube.front.northEast.right.color && cube.left.northEast.back.color === cube.right.northEast.back.color){
					Algorithm.executeNamed('cmll_TC')
					return true
				}

			//CMLL - Sune
			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.right.northEast.right.color &&
				cube.right.northEast.right.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.front.northWest.left.color &&
				cube.front.northWest.front.color === cube.left.northEast.up.color && cube.front.northEast.front.color === cube.front.northWest.up.color &&
				cube.front.northEast.right.color === cube.right.northEast.back.color && cube.right.northEast.up.color === cube.left.northEast.left.color){
					Algorithm.executeNamed('cmll_SuneLB')
					return true
				}

			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.right.northEast.right.color &&
				cube.right.northEast.right.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.front.northWest.left.color &&
				cube.front.northWest.front.color === cube.right.northEast.up.color && cube.front.northEast.front.color === cube.left.northEast.up.color &&
				cube.front.northEast.right.color === cube.right.northEast.back.color && cube.front.northWest.up.color === cube.left.northEast.left.color){
					Algorithm.executeNamed('cmll_SuneX')
					return true
				}

			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.right.northEast.right.color &&
				cube.right.northEast.right.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.front.northWest.left.color &&
				cube.front.northWest.front.color === cube.right.northEast.up.color && cube.front.northEast.front.color === cube.front.northWest.up.color &&
				cube.front.northEast.right.color === cube.left.northEast.left.color && cube.left.northEast.up.color === cube.right.northEast.back.color){
					Algorithm.executeNamed('cmll_SuneUS')
					return true
				}

			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.right.northEast.right.color &&
				cube.right.northEast.right.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.front.northWest.left.color &&
				cube.front.northWest.front.color === cube.left.northEast.up.color && cube.front.northEast.front.color === cube.right.northEast.up.color &&
				cube.front.northEast.right.color === cube.left.northEast.left.color && cube.front.northWest.up.color === cube.right.northEast.back.color){
					Algorithm.executeNamed('cmll_SuneC')
					return true
				}

			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.right.northEast.right.color &&
				cube.right.northEast.right.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.front.northWest.left.color &&
				cube.front.northWest.front.color === cube.front.northEast.right.color && cube.front.northEast.front.color === cube.right.northEast.up.color &&
				cube.front.northWest.up.color === cube.left.northEast.left.color && cube.left.northEast.up.color === cube.right.northEast.back.color){
					Algorithm.executeNamed('cmll_SuneRB')
					return true
				}

			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.right.northEast.right.color &&
				cube.right.northEast.right.color === cube.left.northEast.back.color && cube.left.northEast.back.color === cube.front.northWest.left.color &&
				cube.front.northWest.front.color === cube.front.northEast.right.color && cube.front.northEast.front.color === cube.left.northEast.up.color &&
				cube.front.northWest.up.color === cube.right.northEast.back.color && cube.right.northEast.up.color === cube.left.northEast.left.color){
					Algorithm.executeNamed('cmll_SuneDS')
					return true
				}

			//CMLL - AntiSune 
			if(cube.front.northWest.up.color === cube.up.color && cube.front.northEast.front.color === cube.left.northEast.up.color && 
				cube.front.northWest.front.color === cube.right.northEast.up.color && cube.front.northEast.up.color === cube.right.northEast.right.color
				&& cube.front.northWest.left.color === cube.left.northEast.back.color){
					Algorithm.executeNamed('cmll_AntiSuneX')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northEast.front.color === cube.right.northEast.up.color && 
				cube.front.northWest.front.color === cube.right.northWest.up.color && cube.front.northWest.left.color === cube.left.northEast.back.color
				&& cube.left.northEast.up.color === cube.right.northEast.right.color){
					Algorithm.executeNamed('cmll_AntiSuneRB')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northEast.front.color === cube.right.northEast.up.color && 
				cube.front.northWest.front.color === cube.left.northEast.up.color && cube.front.northWest.left.color === cube.right.northEast.right.color
				&& cube.left.northEast.back.color === cube.front.northEast.up.color){
					Algorithm.executeNamed('cmll_AntiSuneC')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northEast.front.color === cube.left.northEast.up.color && 
				cube.front.northWest.front.color === cube.front.northEast.up.color && cube.front.northWest.left.color === cube.right.northEast.right.color
				&& cube.left.northEast.back.color === cube.right.northEast.up.color){
					Algorithm.executeNamed('cmll_AntiSuneDS')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northEast.front.color === cube.front.northWest.left.color && 
				cube.front.northWest.front.color === cube.right.northEast.up.color && cube.left.northEast.up.color === cube.right.northEast.right.color
				&& cube.left.northEast.back.color === cube.front.northEast.up.color){
					Algorithm.executeNamed('cmll_AntiSuneUS')
					return true
				}

			if(cube.front.northWest.up.color === cube.up.color && cube.front.northEast.front.color === cube.front.northWest.left.color && 
				cube.front.northWest.front.color === cube.left.northEast.up.color && cube.right.northEast.up.color === cube.left.northEast.back.color
				&& cube.front.northEast.up.color === cube.right.northEast.right.color){
					Algorithm.executeNamed('cmll_AntiSuneLB')
					return true
				}

			//CMLL - L
			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.front.northWest.left.color &&
				cube.front.northWest.left.color === cube.left.northEast.up.color && cube.left.northEast.up.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.right.northEast.right.color && cube.front.northEast.front.color === cube.front.northWest.up.color &&
				cube.front.northEast.right.color === cube.left.northEast.back.color && cube.right.northEast.up.color === cube.left.northEast.left.color){
					Algorithm.executeNamed('cmll_LB')
					return true
				}

			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.front.northWest.left.color &&
				cube.front.northWest.left.color === cube.left.northEast.up.color && cube.left.northEast.up.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.right.northEast.right.color && cube.front.northEast.front.color === cube.left.northEast.left.color &&
				cube.front.northEast.right.color === cube.right.northEast.up.color && cube.front.northWest.up.color === cube.left.northEast.back.color){
					Algorithm.executeNamed('cmll_LG')
					return true
				}

			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.front.northWest.left.color &&
				cube.front.northWest.left.color === cube.left.northEast.up.color && cube.left.northEast.up.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.left.northEast.left.color && cube.front.northEast.front.color === cube.front.northWest.up.color &&
				cube.front.northEast.right.color === cube.right.northEast.up.color && cube.right.northEast.right.color === cube.left.northEast.back.color){
					Algorithm.executeNamed('cmll_LP')
					return true
				}

			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.front.northWest.left.color &&
				cube.front.northWest.left.color === cube.left.northEast.up.color && cube.left.northEast.up.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.front.northEast.right.color && cube.front.northEast.front.color === cube.left.northEast.left.color &&
				cube.front.northWest.up.color === cube.right.northEast.up.color && cube.right.northEast.right.color === cube.left.northEast.back.color){
					Algorithm.executeNamed('cmll_LFC')
					return true
				}

			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.front.northWest.left.color &&
				cube.front.northWest.left.color === cube.left.northEast.up.color && cube.left.northEast.up.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.front.northEast.right.color && cube.front.northEast.front.color === cube.right.northEast.right.color &&
				cube.front.northWest.up.color === cube.left.northEast.back.color && cube.right.northEast.up.color === cube.left.northEast.left.color){
					Algorithm.executeNamed('cmll_LD')
					return true
				}

			if(cube.front.northEast.up.color === cube.up.color && cube.front.northEast.up.color === cube.front.northWest.left.color &&
				cube.front.northWest.left.color === cube.left.northEast.up.color && cube.left.northEast.up.color === cube.right.northEast.back.color &&
				cube.front.northWest.front.color === cube.left.northEast.left.color && cube.front.northEast.front.color === cube.right.northEast.right.color &&
				cube.front.northWest.up.color === cube.right.northEast.up.color && cube.front.northEast.right.color === cube.left.northEast.back.color){
					Algorithm.executeNamed('cmll_LBC')
					return true
				}


		}


		//LL Perms
		if( 
			cube.up.edges.cubelets.every( function( c ){
			return c.up.color === cube.up.color || c.up.color === cube.down.color
			}) && 
			cube.down.edges.cubelets.every(function(c){
				return c.down.color === cube.down.color || c.down.color === cube.up.color
			})) 
			{
			if(cube.front.south.front.color === cube.back.color && cube.back.west.back.color === cube.front.color){
				Algorithm.execute("M2 U2 M2")
				return true
			}
			
			if(cube.front.north.front.color === cube.front.color && cube.front.north.up.color === cube.down.color){
				Algorithm.execute("M' U2 M")
				return true
			}

			if(cube.back.east.back.color === cube.back.color && cube.back.east.up.color === cube.down.color){
				Algorithm.execute("M U2 M'")
				return true
			}

			if(cube.front.north.front.color === cube.back.color && cube.left.east.left.color === cube.right.color && cube.back.east.back.color === cube.front.color && cube.right.north.right.color === cube.left.color && cube.front.northWest.front.color === cube.front.color && cube.front.northEast.front.color === cube.front.color){
                Algorithm.executeNamed('hPerm')
                return true
            }

            if(cube.front.north.front.color === cube.front.northWest.left.color && cube.left.east.left.color === cube.front.northEast.front.color && cube.back.east.back.color === cube.front.northEast.right.color && cube.right.north.right.color === cube.right.northEast.back.color){
                Algorithm.executeNamed('zPerm')
                return true
            }

            if(cube.front.north.front.color === cube.right.northWest.right.color && cube.left.east.left.color === cube.front.northWest.front.color && cube.right.north.right.color === cube.left.southEast.left.color && cube.back.east.back.color === cube.back.southEast.back.color && cube.front.northWest.front.color ===  cube.front.northEast.front.color){
                Algorithm.executeNamed('uPermA')
                return true
            }

            if(cube.front.north.front.color === cube.front.northWest.left.color && cube.left.east.left.color === cube.front.northEast.right.color && cube.right.north.right.color === cube.front.northWest.front.color && cube.back.east.back.color ===  cube.back.southEast.back.color && cube.back.southEast.back.color === cube.back.northEast.back.color){
                Algorithm.executeNamed('uPermB')
                return true
            }
		}

		Algorithm.execute('U')
        return true

	}

	return solveRouxTop()

}

